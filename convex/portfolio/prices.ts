import { ConvexError, v } from "convex/values";
import { authMutation, authQuery } from "../auth";
import { assertNonNegative, assertPositive, assertTimestamp } from "./utils";
import { assetPerformanceValidator, priceHistoryValidator } from "./validators";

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

export const listAssetPerformance = authQuery({
	args: {},
	returns: v.array(assetPerformanceValidator),
	handler: async (ctx) => {
		const { userId } = ctx;
		const assets = await ctx.db
			.query("assets")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.order("asc")
			.collect();

		const results: Array<{
			assetId: (typeof assets)[number]["_id"];
			assetName: string;
			assetCategory: (typeof assets)[number]["category"];
			assetUnit?: string;
			holdingQuantity: number;
			avgCostPrice: number;
			costBasis: number;
			latestPrice: number | null;
			latestPriceRecordedAt: number | null;
			currentValue: number | null;
			unrealizedPnl: number | null;
			unrealizedPnlPercent: number | null;
		}> = [];

		for (const asset of assets) {
			const transactions = await ctx.db
				.query("transactions")
				.withIndex("by_userId_and_assetId_and_occurredAt", (q) =>
					q.eq("userId", userId).eq("assetId", asset._id),
				)
				.order("asc")
				.collect();

			let holdingQuantity = 0;
			let costBasis = 0;

			for (const transaction of transactions) {
				if (transaction.type === "buy") {
					holdingQuantity += transaction.quantity;
					costBasis +=
						transaction.quantity * transaction.price + (transaction.fees ?? 0);
					continue;
				}

				if (holdingQuantity <= 0) {
					continue;
				}

				const effectiveSellQuantity = Math.min(
					transaction.quantity,
					holdingQuantity,
				);
				const averageCostPerUnit = costBasis / holdingQuantity;
				costBasis -= averageCostPerUnit * effectiveSellQuantity;
				holdingQuantity -= effectiveSellQuantity;

				if (holdingQuantity <= 1e-12) {
					holdingQuantity = 0;
					costBasis = 0;
				}
			}

			const latestPriceRecord = await ctx.db
				.query("priceHistory")
				.withIndex("by_userId_and_assetId_and_recordedAt", (q) =>
					q.eq("userId", userId).eq("assetId", asset._id),
				)
				.order("desc")
				.first();

			const latestPrice = latestPriceRecord?.price ?? null;
			const currentValue =
				latestPrice === null ? null : holdingQuantity * latestPrice;
			const unrealizedPnl =
				currentValue === null ? null : currentValue - costBasis;
			const unrealizedPnlPercent =
				unrealizedPnl === null || costBasis <= 0
					? null
					: (unrealizedPnl / costBasis) * 100;

			results.push({
				assetId: asset._id,
				assetName: asset.name,
				assetCategory: asset.category,
				assetUnit: asset.unit,
				holdingQuantity,
				avgCostPrice: holdingQuantity > 0 ? costBasis / holdingQuantity : 0,
				costBasis,
				latestPrice,
				latestPriceRecordedAt: latestPriceRecord?.recordedAt ?? null,
				currentValue,
				unrealizedPnl,
				unrealizedPnlPercent,
			});
		}

		return results;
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
		if (!asset || asset.userId !== userId)
			throw new ConvexError("Asset not found");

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
			throw new ConvexError("Price record not found");
		}
		await ctx.db.delete(args.priceId);
		return null;
	},
});
