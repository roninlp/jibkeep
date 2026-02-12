import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { assetCategory, transactionType } from "./schema";

const bucketValidator = v.object({
	_id: v.id("Buckets"),
	_creationTime: v.number(),
	name: v.string(),
	notes: v.optional(v.string()),
	currency: v.optional(v.string()),
});

const assetValidator = v.object({
	_id: v.id("assets"),
	_creationTime: v.number(),
	name: v.string(),
	symbol: v.optional(v.string()),
	category: assetCategory,
	currency: v.optional(v.string()),
	unit: v.optional(v.string()),
});

const transactionValidator = v.object({
	_id: v.id("transactions"),
	_creationTime: v.number(),
	bucketId: v.id("Buckets"),
	assetId: v.id("assets"),
	type: transactionType,
	quantity: v.number(),
	price: v.number(),
	fees: v.optional(v.number()),
	occurredAt: v.number(),
	notes: v.optional(v.string()),
});

const priceHistoryValidator = v.object({
	_id: v.id("priceHistory"),
	_creationTime: v.number(),
	assetId: v.id("assets"),
	price: v.number(),
	recordedAt: v.number(),
	source: v.optional(v.string()),
});

export const listBuckets = query({
	args: {},
	returns: v.array(bucketValidator),
	handler: async (ctx) => {
		return await ctx.db.query("Buckets").order("asc").collect();
	},
});

export const createBucket = mutation({
	args: {
		name: v.string(),
		notes: v.optional(v.string()),
		currency: v.optional(v.string()),
	},
	returns: v.id("Buckets"),
	handler: async (ctx, args) => {
		return await ctx.db.insert("Buckets", {
			name: args.name,
			notes: args.notes,
			currency: args.currency,
		});
	},
});

export const updateBucket = mutation({
	args: {
		bucketId: v.id("Buckets"),
		name: v.optional(v.string()),
		notes: v.optional(v.string()),
		currency: v.optional(v.string()),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		const { bucketId, ...updates } = args;
		const cleanUpdates = Object.fromEntries(
			Object.entries(updates).filter(([_, value]) => value !== undefined),
		);

		if (Object.keys(cleanUpdates).length > 0) {
			await ctx.db.patch("Buckets", bucketId, cleanUpdates);
		}
		return null;
	},
});

export const removeBucket = mutation({
	args: { bucketId: v.id("Buckets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		await ctx.db.delete("Buckets", args.bucketId);
		return null;
	},
});

export const listAssets = query({
	args: {
		category: v.optional(assetCategory),
	},
	returns: v.array(assetValidator),
	handler: async (ctx, args) => {
		const category = args.category;
		if (category) {
			return await ctx.db
				.query("assets")
				.withIndex("by_category", (q) => q.eq("category", category))
				.order("asc")
				.collect();
		}
		return await ctx.db.query("assets").order("asc").collect();
	},
});

export const createAsset = mutation({
	args: {
		name: v.string(),
		symbol: v.optional(v.string()),
		category: assetCategory,
		currency: v.optional(v.string()),
		unit: v.optional(v.string()),
	},
	returns: v.id("assets"),
	handler: async (ctx, args) => {
		return await ctx.db.insert("assets", {
			name: args.name,
			symbol: args.symbol,
			category: args.category,
			currency: args.currency,
			unit: args.unit,
		});
	},
});

export const updateAsset = mutation({
	args: {
		assetId: v.id("assets"),
		name: v.optional(v.string()),
		symbol: v.optional(v.string()),
		category: v.optional(assetCategory),
		currency: v.optional(v.string()),
		unit: v.optional(v.string()),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		const { assetId, ...updates } = args;
		const cleanUpdates = Object.fromEntries(
			Object.entries(updates).filter(([_, value]) => value !== undefined),
		);

		if (Object.keys(cleanUpdates).length > 0) {
			await ctx.db.patch("assets", assetId, cleanUpdates);
		}
		return null;
	},
});

export const removeAsset = mutation({
	args: { assetId: v.id("assets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		await ctx.db.delete("assets", args.assetId);
		return null;
	},
});

export const listTransactionsByBucket = query({
	args: { bucketId: v.id("Buckets") },
	returns: v.array(transactionValidator),
	handler: async (ctx, args) => {
		return await ctx.db
			.query("transactions")
			.withIndex("by_bucket", (q) => q.eq("bucketId", args.bucketId))
			.order("desc")
			.collect();
	},
});

export const listTransactionsByAsset = query({
	args: { assetId: v.id("assets") },
	returns: v.array(transactionValidator),
	handler: async (ctx, args) => {
		return await ctx.db
			.query("transactions")
			.withIndex("by_asset", (q) => q.eq("assetId", args.assetId))
			.order("desc")
			.collect();
	},
});

export const addTransaction = mutation({
	args: {
		bucketId: v.id("Buckets"),
		assetId: v.id("assets"),
		type: transactionType,
		quantity: v.number(),
		price: v.number(),
		fees: v.optional(v.number()),
		occurredAt: v.number(),
		notes: v.optional(v.string()),
	},
	returns: v.id("transactions"),
	handler: async (ctx, args) => {
		return await ctx.db.insert("transactions", {
			bucketId: args.bucketId,
			assetId: args.assetId,
			type: args.type,
			quantity: args.quantity,
			price: args.price,
			fees: args.fees,
			occurredAt: args.occurredAt,
			notes: args.notes,
		});
	},
});

export const removeTransaction = mutation({
	args: { transactionId: v.id("transactions") },
	returns: v.null(),
	handler: async (ctx, args) => {
		await ctx.db.delete("transactions", args.transactionId);
		return null;
	},
});

export const listPricesByAsset = query({
	args: {
		assetId: v.id("assets"),
		limit: v.optional(v.number()),
	},
	returns: v.array(priceHistoryValidator),
	handler: async (ctx, args) => {
		const query = ctx.db
			.query("priceHistory")
			.withIndex("by_asset_and_recordedAt", (q) =>
				q.eq("assetId", args.assetId),
			)
			.order("desc");

		if (args.limit !== undefined) {
			return await query.take(args.limit);
		}

		return await query.collect();
	},
});

export const getLatestPrice = query({
	args: { assetId: v.id("assets") },
	returns: v.union(priceHistoryValidator, v.null()),
	handler: async (ctx, args) => {
		return await ctx.db
			.query("priceHistory")
			.withIndex("by_asset_and_recordedAt", (q) =>
				q.eq("assetId", args.assetId),
			)
			.order("desc")
			.first();
	},
});

export const recordPrice = mutation({
	args: {
		assetId: v.id("assets"),
		price: v.number(),
		recordedAt: v.number(),
		source: v.optional(v.string()),
	},
	returns: v.id("priceHistory"),
	handler: async (ctx, args) => {
		return await ctx.db.insert("priceHistory", {
			assetId: args.assetId,
			price: args.price,
			recordedAt: args.recordedAt,
			source: args.source,
		});
	},
});

export const removePrice = mutation({
	args: { priceId: v.id("priceHistory") },
	returns: v.null(),
	handler: async (ctx, args) => {
		await ctx.db.delete("priceHistory", args.priceId);
		return null;
	},
});
