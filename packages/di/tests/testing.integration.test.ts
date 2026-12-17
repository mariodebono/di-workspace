/*
 * SPDX-License-Identifier: MPL-2.0
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { describe, expect, it, vi } from "vitest";
import {
    createTestingApp,
    Injectable,
    Logger,
    ModuleRef,
    REQUEST_CONTEXT,
} from "../src/index.js";

describe("core testing helpers", () => {
    it("creates isolated testing apps and resolves providers", () => {
        class FeatureService {
            readonly id = "feature";
        }
        Injectable()(FeatureService);

        const app = createTestingApp([
            FeatureService,
            { provide: "VALUE_TOKEN", useValue: 123 },
            {
                provide: "CTX_TOKEN",
                useFactory: (ctx: unknown) => ctx,
                inject: [REQUEST_CONTEXT],
            },
        ]);

        try {
            expect(app.get(FeatureService).id).toBe("feature");
            expect(app.get<number>("VALUE_TOKEN")).toBe(123);
            expect(app.get("CTX_TOKEN")).toBe("CTX_TOKEN");
        } finally {
            app.teardown();
        }
    });

    it("resolves tags in registration order and respects provider scope", async () => {
        const tag = Symbol("tools");
        const ready = Promise.withResolvers<void>();
        const app = createTestingApp([
            {
                provide: "first",
                tags: [tag],
                useFactory: async () => {
                    await ready.promise;
                    return { id: 1 };
                },
            },
            {
                provide: "second",
                scope: "transient",
                tags: [tag],
                useFactory: () => {
                    ready.resolve();
                    return { id: 2 };
                },
            },
        ]);
        try {
            const ref = app.get(ModuleRef);
            const first = await ref.resolveAllByTag<{ id: number }>(tag);
            const second = await ref.resolveAllByTag(tag);
            expect(first.map((item) => item.id)).toEqual([1, 2]);
            expect(second[0]).toBe(first[0]);
            expect(second[1]).not.toBe(first[1]);
            expect(ref.findByTag(tag)).toEqual(["first", "second"]);
            await expect(ref.resolveAllByTag("missing")).resolves.toEqual([]);
        } finally {
            ready.resolve();
            await app.teardownAsync();
        }
    });

    it("preserves the error from a tagged provider", async () => {
        const failure = new Error("Cannot initialise plugin");
        const app = createTestingApp([
            {
                provide: "broken",
                tags: ["plugins"],
                useFactory: vi.fn().mockRejectedValue(failure),
            },
        ]);
        try {
            await expect(
                app.get(ModuleRef).resolveAllByTag("plugins"),
            ).rejects.toBe(failure);
        } finally {
            await app.teardownAsync();
        }
    });

    it("supports logger context and output methods", () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
        const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
        const debugSpy = vi
            .spyOn(console, "debug")
            .mockImplementation(() => {});
        const errorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        const logger = new Logger().withContext("Spec");

        logger.log("hello");
        logger.warn("warn");
        logger.debug("debug");
        logger.error(new Error("boom"));
        logger.error("plain error message");

        expect(logSpy).toHaveBeenCalledOnce();
        expect(warnSpy).toHaveBeenCalledOnce();
        expect(debugSpy).toHaveBeenCalledOnce();
        expect(errorSpy).toHaveBeenCalledTimes(2);
    });

    it("supports async resolution and async teardown", async () => {
        const ASYNC_TOKEN = Symbol("ASYNC_TOKEN");

        class AsyncDestroyService {
            static destroyed = false;

            async onModuleDestroy(): Promise<void> {
                await Promise.resolve();
                AsyncDestroyService.destroyed = true;
            }
        }
        Injectable()(AsyncDestroyService);
        AsyncDestroyService.destroyed = false;

        const app = createTestingApp([
            AsyncDestroyService,
            {
                provide: ASYNC_TOKEN,
                useFactory: async () => 999,
            },
        ]);

        try {
            await expect(app.resolve<number>(ASYNC_TOKEN)).resolves.toBe(999);
            app.get(AsyncDestroyService);
        } finally {
            await app.teardownAsync();
        }

        expect(AsyncDestroyService.destroyed).toBe(true);
    });
});
