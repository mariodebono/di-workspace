/*
 * SPDX-License-Identifier: MPL-2.0
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { Logger, Module } from "@mariodebono/di";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElectronApplication } from "../src/application.js";
import { CloseBehaviorService } from "../src/close-behavior.service.js";
import {
    LifecycleHookOrder,
    OnMainWindowShow,
} from "../src/decorators/lifecycle-hooks.decorator.js";
import { ElectronAppService } from "../src/electron-app.service.js";
import { BridgeController, IpcHandle } from "../src/ipc.js";
import { WindowManagerService } from "../src/window-manager.js";

const electron = await vi.hoisted(async () => {
    const { EventEmitter } = await import("node:events");
    const app = Object.assign(new EventEmitter(), {
        requestSingleInstanceLock: vi.fn(() => true),
        releaseSingleInstanceLock: vi.fn(),
        whenReady: vi.fn().mockResolvedValue(undefined),
    });
    const handlers = new Map<string, unknown>();
    const ipcMain = {
        /**
         * Reject duplicate channels as Electron does.
         * @param channel - Channel to reserve.
         * @param handler - Listener installed by the caller.
         */
        handle(channel: string, handler: unknown) {
            if (handlers.has(channel)) throw new Error(`Duplicate ${channel}`);
            handlers.set(channel, handler);
        },
        removeHandler: handlers.delete.bind(handlers),
    };
    const loadURL = vi.fn().mockResolvedValue(undefined);
    const windows: BrowserWindow[] = [];
    class BrowserWindow extends EventEmitter {
        /** Keep the native window available after the application releases it. */
        constructor() {
            super();
            windows.push(this);
        }
        webContents = Object.assign(new EventEmitter(), { getURL: vi.fn() });
        loadURL = loadURL;
        show = vi.fn();
        isDestroyed = vi.fn(() => false);
        destroy = vi.fn(() => {
            this.isDestroyed.mockReturnValue(true);
            this.emit("closed");
        });
    }
    const Menu = { buildFromTemplate: vi.fn(), setApplicationMenu: vi.fn() };
    return { app, BrowserWindow, Menu, ipcMain, handlers, windows, loadURL };
});

vi.mock("electron/main", () => electron);
vi.mock("electron", () => electron);
vi.mock("electron-log", () => ({ default: {} }));

Reflect.defineMetadata("design:paramtypes", [Logger], WindowManagerService);
Reflect.defineMetadata(
    "design:paramtypes",
    [WindowManagerService, CloseBehaviorService],
    ElectronAppService,
);

const shown = vi.fn();
const afterShow = vi.fn();
const ping = vi.fn();
const validate = vi.fn();
const disposed = vi.fn();

@BridgeController({ namespace: "test" })
class TestController {
    /** Expose two channels so registration can fail partway through. */
    @IpcHandle("second")
    @IpcHandle("first")
    ping() {
        ping();
        return "pong";
    }
}

class WindowObserver {
    /** Record window events delivered to the provider. */
    @OnMainWindowShow({ order: LifecycleHookOrder.Before })
    onShow() {
        return shown();
    }

    /** Record the later phase separately to detect dispatch after teardown. */
    @OnMainWindowShow({ order: LifecycleHookOrder.After })
    afterShow() {
        afterShow();
    }

    onModuleDestroy = disposed;
}

@Module({ providers: [TestController, WindowObserver] })
class EntryModule {}

/** Start the same application against the shared Electron process. */
async function start() {
    const result = await createElectronApplication(EntryModule, {
        instanceMode: "single",
        ipcEventValidator: validate,
        mainWindowOptions: { url: "https://example.test/" },
        logger: {
            debug: vi.fn(),
            error: vi.fn(),
            log: vi.fn(),
            warn: vi.fn(),
            withContext: vi.fn().mockReturnThis(),
        },
    });
    if (result.status !== "started")
        throw new Error("Expected application to start");
    return result.application;
}

describe("Electron application disposal", () => {
    const { app, handlers, windows, ipcMain } = electron;
    beforeEach(() => {
        vi.clearAllMocks();
        app.removeAllListeners();
        handlers.clear();
        windows.length = 0;
    });

    it("detaches only its own listeners and handlers and allows a restart", async () => {
        const unrelated = vi.fn();
        app.on("before-quit", unrelated);
        ipcMain.handle("external", unrelated);
        const application = await start();
        const window = windows[0];
        window.emit("show");
        await vi.waitFor(() => expect(shown).toHaveBeenCalledOnce());
        window.on("show", unrelated);
        expect([...handlers.keys()]).toEqual(["external", "first", "second"]);

        await application.destroyAsync();
        await application.destroyAsync();
        expect(disposed).toHaveBeenCalledOnce();
        expect(app.releaseSingleInstanceLock).toHaveBeenCalledOnce();
        expect(app.listeners("before-quit")).toEqual([unrelated]);
        expect(app.listenerCount("second-instance")).toBe(0);
        expect(handlers).toEqual(new Map([["external", unrelated]]));

        const restarted = await start();
        window.emit("show");
        expect(window.listeners("show")).toEqual([unrelated]);
        expect(unrelated).toHaveBeenCalledOnce();
        expect(shown).toHaveBeenCalledOnce();
        expect([...handlers.keys()]).toEqual(["external", "first", "second"]);
        await restarted.destroyAsync();
    });

    it("stops a paused window callback before dispatching its next phase", async () => {
        const gate = Promise.withResolvers<void>();
        shown.mockReturnValueOnce(gate.promise);
        const application = await start();
        const pending = windows[0].listeners("show")[0]();
        expect(shown).toHaveBeenCalledOnce();
        await application.destroyAsync();
        gate.resolve();
        await pending;
        expect(afterShow).not.toHaveBeenCalled();
    });

    it("does not enter a controller after disposal during validation", async () => {
        const application = await start();
        const gate = Promise.withResolvers<void>();
        validate.mockReturnValueOnce(gate.promise);
        const invoke = handlers.get("first") as (
            event: unknown,
        ) => Promise<unknown>;
        const senderFrame = { url: "https://example.test/" };
        const sender = Object.assign(windows[0].webContents, {
            mainFrame: senderFrame,
        });
        const response = invoke({ sender, senderFrame });
        expect(validate).toHaveBeenCalledOnce();
        await application.destroyAsync();
        gate.resolve();
        await expect(response).resolves.toMatchObject({ success: false });
        expect(ping).not.toHaveBeenCalled();
    });

    it("rolls back earlier channels when a later channel is already in use", async () => {
        const existing = vi.fn();
        ipcMain.handle("second", existing);

        await expect(start()).rejects.toThrow("Duplicate second");
        expect(handlers).toEqual(new Map([["second", existing]]));
        expect(disposed).toHaveBeenCalledOnce();
        expect(app.releaseSingleInstanceLock).toHaveBeenCalledOnce();
        expect(app.listenerCount("second-instance")).toBe(0);
    });

    it("destroys the unfinished window and releases resources when loading fails", async () => {
        const failure = new Error("Load failed");
        electron.loadURL.mockRejectedValueOnce(failure);

        await expect(start()).rejects.toBe(failure);
        expect(windows[0].destroy).toHaveBeenCalledOnce();
        expect(handlers.size).toBe(0);
        expect(app.listenerCount("before-quit")).toBe(0);
        expect(app.releaseSingleInstanceLock).toHaveBeenCalledOnce();
        expect(disposed).toHaveBeenCalledOnce();
    });
});
