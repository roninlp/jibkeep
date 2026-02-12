import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { assetCategory, bucketType, transactionType } from "./schema";

const bucketValidator = v.object({
	_id: v.id("buckets"),
	_creationTime: v.number(),
	name: v.string(),
	notes: v.optional(v.string()),
	currency: v.optional(v.string()),
	bucketType: v.optional(bucketType),
	isArchived: v.boolean(),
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
	bucketId: v.id("buckets"),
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

const stripUndefined = <T extends Record<string, unknown>>(obj: T) =>
	Object.fromEntries(
		Object.entries(obj).filter(([, value]) => value !== undefined),
	) as Partial<T>;

const assertPositive = (field: string, value: number) => {
	if (!(value > 0)) throw new Error(`${field} must be greater than 0`);
};

const assertNonNegative = (field: string, value: number) => {
	if (value < 0) throw new Error(`${field} must be non-negative`);
};

const assertTimestamp = (field: string, value: number) => {
	if (!Number.isFinite(value) || value <= 0) {
		throw new Error(`${field} must be a valid positive timestamp`);
	}
};

export const listBuckets = query({
	args: {
		includeArchived: v.optional(v.boolean()),
	},
	returns: v.array(bucketValidator),
	handler: async (ctx, args) => {
		if (!args.includeArchived) {
			return await ctx.db
				.query("buckets")
				.withIndex("by_isArchived", (q) => q.eq("isArchived", false))
				.order("asc")
				.collect();
		}

		return await ctx.db.query("buckets").order("asc").collect();
	},
});

export const listActiveBuckets = query({
	args: {},
	returns: v.array(bucketValidator),
	handler: async (ctx) => {
		return await ctx.db
			.query("buckets")
			.withIndex("by_isArchived", (q) => q.eq("isArchived", false))
			.order("asc")
			.collect();
	},
});

export const createBucket = mutation({
	args: {
		name: v.string(),
		notes: v.optional(v.string()),
		currency: v.optional(v.string()),
		bucketType: v.optional(bucketType),
	},
	returns: v.id("buckets"),
	handler: async (ctx, args) => {
		if (!args.name.trim()) throw new Error("name cannot be empty");
		return await ctx.db.insert("buckets", {
			name: args.name.trim(),
			notes: args.notes?.trim(),
			currency: args.currency?.trim(),
			bucketType: args.bucketType,
			isArchived: false,
		});
	},
});

export const updateBucket = mutation({
	args: {
		bucketId: v.id("buckets"),
		name: v.optional(v.string()),
		notes: v.optional(v.string()),
		currency: v.optional(v.string()),
		bucketType: v.optional(bucketType),
		isArchived: v.optional(v.boolean()),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		const { bucketId, ...updates } = args;

		const existing = await ctx.db.get(bucketId);
		if (!existing) throw new Error("Bucket not found");

		const cleanUpdates = stripUndefined({
			...updates,
			name: updates.name?.trim(),
			notes: updates.notes?.trim(),
			currency: updates.currency?.trim(),
		});

		if ("name" in cleanUpdates && !cleanUpdates.name) {
			throw new Error("name cannot be empty");
		}

		if (Object.keys(cleanUpdates).length > 0) {
			await ctx.db.patch(bucketId, cleanUpdates);
		}
		return null;
	},
});

export const removeBucket = mutation({
	args: { bucketId: v.id("buckets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const existing = await ctx.db.get(args.bucketId);
		if (!existing) throw new Error("Bucket not found");

		if (existing.isArchived) return null;

		await ctx.db.patch(args.bucketId, { isArchived: true });
		return null;
	},
});

export const restoreBucket = mutation({
	args: { bucketId: v.id("buckets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const existing = await ctx.db.get(args.bucketId);
		if (!existing) throw new Error("Bucket not found");

		if (!existing.isArchived) return null;

		await ctx.db.patch(args.bucketId, { isArchived: false });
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
		if (!args.name.trim()) throw new Error("name cannot be empty");
		return await ctx.db.insert("assets", {
			...args,
			name: args.name.trim(),
			symbol: args.symbol?.trim(),
			currency: args.currency?.trim(),
			unit: args.unit?.trim(),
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

		const existing = await ctx.db.get(assetId);
		if (!existing) throw new Error("Asset not found");

		const cleanUpdates = stripUndefined({
			...updates,
			name: updates.name?.trim(),
			symbol: updates.symbol?.trim(),
			currency: updates.currency?.trim(),
			unit: updates.unit?.trim(),
		});

		if ("name" in cleanUpdates && !cleanUpdates.name) {
			throw new Error("name cannot be empty");
		}

		if (Object.keys(cleanUpdates).length > 0) {
			await ctx.db.patch(assetId, cleanUpdates);
		}
		return null;
	},
});

export const removeAsset = mutation({
	args: { assetId: v.id("assets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const existing = await ctx.db.get(args.assetId);
		if (!existing) throw new Error("Asset not found");

		const relatedTx = await ctx.db
			.query("transactions")
			.withIndex("by_asset", (q) => q.eq("assetId", args.assetId))
			.first();

		if (relatedTx) {
			throw new Error(
				"Cannot delete asset with existing transactions. Remove transactions first.",
			);
		}

		const latestPrice = await ctx.db
			.query("priceHistory")
			.withIndex("by_asset_and_recordedAt", (q) =>
				q.eq("assetId", args.assetId),
			)
			.first();

		if (latestPrice) {
			throw new Error(
				"Cannot delete asset with existing price history. Remove prices first.",
			);
		}

		await ctx.db.delete(args.assetId);
		return null;
	},
});

export const listTransactionsByBucket = query({
	args: { bucketId: v.id("buckets") },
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
		bucketId: v.id("buckets"),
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
		assertPositive("quantity", args.quantity);
		assertNonNegative("price", args.price);
		assertTimestamp("occurredAt", args.occurredAt);
		if (args.fees !== undefined) assertNonNegative("fees", args.fees);

		const [bucket, asset] = await Promise.all([
			ctx.db.get(args.bucketId),
			ctx.db.get(args.assetId),
		]);

		if (!bucket) throw new Error("Bucket not found");
		if (!asset) throw new Error("Asset not found");

		return await ctx.db.insert("transactions", {
			...args,
			notes: args.notes?.trim(),
		});
	},
});

export const removeTransaction = mutation({
	args: { transactionId: v.id("transactions") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const existing = await ctx.db.get(args.transactionId);
		if (!existing) throw new Error("Transaction not found");
		await ctx.db.delete(args.transactionId);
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
		if (args.limit !== undefined) {
			assertPositive("limit", args.limit);
		}

		const priceQuery = ctx.db
			.query("priceHistory")
			.withIndex("by_asset_and_recordedAt", (q) =>
				q.eq("assetId", args.assetId),
			)
			.order("desc");

		if (args.limit !== undefined) {
			return await priceQuery.take(args.limit);
		}

		return await priceQuery.collect();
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
		assertNonNegative("price", args.price);
		assertTimestamp("recordedAt", args.recordedAt);

		const asset = await ctx.db.get(args.assetId);
		if (!asset) throw new Error("Asset not found");

		return await ctx.db.insert("priceHistory", {
			...args,
			source: args.source?.trim(),
		});
	},
});

export const removePrice = mutation({
	args: { priceId: v.id("priceHistory") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const existing = await ctx.db.get(args.priceId);
		if (!existing) throw new Error("Price record not found");
		await ctx.db.delete(args.priceId);
		return null;
	},
});
