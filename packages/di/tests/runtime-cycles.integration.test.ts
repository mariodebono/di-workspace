/*
 * SPDX-License-Identifier: MPL-2.0
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { describe, expect, it, vi } from "vitest";
import {
    createApplication,
    createTestingApp,
    Injectable,
    Module,
    ModuleRef,
} from "../src/index.js";

class Registry {
    plugins: unknown[] = [];

    /**
     * @param ref Access to the application's tagged providers.
     */
    constructor(private readonly ref: ModuleRef) {}

    /** Discover plugins in parallel after an asynchronous boundary. */
    async onModuleInit(): Promise<void> {
        await Promise.resolve();
        const tokens = this.ref.findByTag("plugin");
        this.plugins = await Promise.all(
            tokens.map((token) => this.ref.resolve(token)),
        );
    }
}
Injectable()(Registry);
Reflect.defineMetadata("design:paramtypes", [ModuleRef], Registry);

describe("runtime dependency cycles", () => {
    it("reports the tagged plugin that depends on its own registry", async () => {
        class Plugin {
            /**
             * @param registry Registry discovering this plugin.
             */
            constructor(readonly registry: Registry) {}
        }
        Injectable({ tags: ["plugin"] })(Plugin);
        Reflect.defineMetadata("design:paramtypes", [Registry], Plugin);
        class RootModule {}
        Module({ providers: [Registry, Plugin] })(RootModule);

        await expect(createApplication(RootModule)).rejects.toThrow(
            /Circular dependency detected: Registry -> Plugin -> Registry/,
        );
    });

    it("rejects both concurrent roots in a factory cycle and allows a retry", async () => {
        let cyclic = true;
        const app = createTestingApp([
            {
                provide: "A",
                inject: [ModuleRef],
                /** @param ref Access to the other pending factory. */
                useFactory: async (ref: ModuleRef) => ref.resolve("B"),
            },
            {
                provide: "B",
                inject: [ModuleRef],
                /** @param ref Access to the first factory during the cycle. */
                useFactory: async (ref: ModuleRef) =>
                    cyclic ? ref.resolve("A") : 42,
            },
        ]);
        try {
            const cycle =
                /Circular dependency detected: (A -> B -> A|B -> A -> B)/;
            await Promise.all([
                expect(app.resolve("A")).rejects.toThrow(cycle),
                expect(app.resolve("B")).rejects.toThrow(cycle),
            ]);
            cyclic = false;
            await expect(app.resolve("A")).resolves.toBe(42);
        } finally {
            await app.teardownAsync();
        }
    });

    it("waits for a transient plugin still creating a resource after its sibling fails", async () => {
        const failure = new Error("plugin failed");
        const destroy = vi.fn();
        class Root {}
        Module({
            providers: [
                Registry,
                {
                    provide: "broken",
                    scope: "transient",
                    tags: ["plugin"],
                    useFactory: vi.fn().mockRejectedValue(failure),
                },
                {
                    provide: "slow",
                    scope: "transient",
                    tags: ["plugin"],
                    inject: [ModuleRef],
                    /** @param ref Access to a singleton created after the failure. */
                    useFactory: async (ref: ModuleRef) => {
                        await new Promise<void>((resolve) =>
                            setImmediate(resolve),
                        );
                        return ref.resolve("resource");
                    },
                },
                { provide: "resource", useValue: { onModuleDestroy: destroy } },
            ],
        })(Root);
        await expect(createApplication(Root, { logger: false })).rejects.toBe(
            failure,
        );
        expect(destroy).toHaveBeenCalledOnce();
    });

    it("shares a pending singleton across parallel discovery and independent callers", async () => {
        const createShared = vi.fn(async () => ({}));
        const app = createTestingApp([
            Registry,
            { provide: "shared", useFactory: createShared },
            ...["first", "second"].map((provide) => ({
                provide,
                tags: ["plugin"],
                inject: ["shared"],
                /** @param shared Singleton used by both plugins. */
                useFactory: (shared: unknown) => shared,
            })),
        ]);
        try {
            const [registry, other] = await Promise.all([
                app.resolve(Registry),
                app.resolve(Registry),
            ]);
            expect(registry).toBe(other);
            const shared = app.get("shared");
            expect(registry.plugins).toHaveLength(2);
            expect(registry.plugins[0]).toBe(shared);
            expect(registry.plugins[1]).toBe(shared);
            expect(createShared).toHaveBeenCalledOnce();
        } finally {
            await app.teardownAsync();
        }
    });
});
