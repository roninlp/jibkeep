import { v } from "convex/values";
import { authMutation, authQuery } from "../auth";
import { assertNonNegative, assertPositive, assertTimestamp } from "./utils";
import { priceHistoryValidator } from "./validators";

export const listPricesByAsset = authQuery({
	args: {
		assetId: v.id("assets"),
		limit: v.optional(v.number()),
	},
	returns: v.array(priceHistoryValidator),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		if (args.limit !== undefined) {
			assertPositive("limit", args.limit);
		}

		const priceQuery = ctx.db
			.query("priceHistory")
			.withIndex("by_userId_and_assetId_and_recordedAt", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
			)
			.order("desc");

		if (args.limit !== undefined) {
			return await priceQuery.take(args.limit);
		}

		return await priceQuery.collect();
	},
});

export const getLatestPrice = authQuery({
	args: { assetId: v.id("assets") },
	returns: v.union(priceHistoryValidator, v.null()),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		return await ctx.db
			.query("priceHistory")
			.withIndex("by_userId_and_assetId_and_recordedAt", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
			)
			.order("desc")
			.first();
	},
});

export const recordPrice = authMutation({
	args: {
		assetId: v.id("assets"),
		price: v.number(),
		recordedAt: v.number(),
		source: v.optional(v.string()),
	},
	returns: v.id("priceHistory"),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		assertNonNegative("price", args.price);
		assertTimestamp("recordedAt", args.recordedAt);

		const asset = await ctx.db.get(args.assetId);
		if (!asset || asset.userId !== userId) throw new Error("Asset not found");

		return await ctx.db.insert("priceHistory", {
			userId,
			...args,
			source: args.source?.trim(),
		});
	},
});

export const removePrice = authMutation({
	args: { priceId: v.id("priceHistory") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const existing = await ctx.db.get(args.priceId);
		if (!existing || existing.userId !== userId) {
			throw new Error("Price record not found");
		}
		await ctx.db.delete(args.priceId);
		return null;
	},
});
