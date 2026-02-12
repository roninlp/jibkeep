import { v } from "convex/values";
import { authMutation, authQuery } from "./auth";
import { assetCategory, transactionType } from "./schema";

const bucketValidator = v.object({
	_id: v.id("buckets"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
	name: v.string(),
	notes: v.optional(v.string()),
	isArchived: v.boolean(),
});

const assetValidator = v.object({
	_id: v.id("assets"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
	name: v.string(),
	symbol: v.optional(v.string()),
	category: assetCategory,
	currency: v.optional(v.string()),
	unit: v.optional(v.string()),
});

const transactionValidator = v.object({
	_id: v.id("transactions"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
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
	userId: v.optional(v.string()),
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

export const listBuckets = authQuery({
	args: {
		includeArchived: v.optional(v.boolean()),
	},
	returns: v.array(bucketValidator),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		if (!args.includeArchived) {
			return await ctx.db
				.query("buckets")
				.withIndex("by_userId_and_isArchived", (q) =>
					q.eq("userId", userId).eq("isArchived", false),
				)
				.order("asc")
				.collect();
		}

		return await ctx.db
			.query("buckets")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.order("asc")
			.collect();
	},
});

export const listActiveBuckets = authQuery({
	args: {},
	returns: v.array(bucketValidator),
	handler: async (ctx) => {
		const { userId } = ctx;
		return await ctx.db
			.query("buckets")
			.withIndex("by_userId_and_isArchived", (q) =>
				q.eq("userId", userId).eq("isArchived", false),
			)
			.order("asc")
			.collect();
	},
});

export const createBucket = authMutation({
	args: {
		name: v.string(),
		notes: v.optional(v.string()),
	},
	returns: v.id("buckets"),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		if (!args.name.trim()) throw new Error("name cannot be empty");
		return await ctx.db.insert("buckets", {
			userId,
			name: args.name.trim(),
			notes: args.notes?.trim(),
			isArchived: false,
		});
	},
});

export const updateBucket = authMutation({
	args: {
		bucketId: v.id("buckets"),
		name: v.optional(v.string()),
		notes: v.optional(v.string()),
		isArchived: v.optional(v.boolean()),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const { bucketId, ...updates } = args;

		const existing = await ctx.db.get(bucketId);
		if (!existing || existing.userId !== userId)
			throw new Error("Bucket not found");

		const cleanUpdates = stripUndefined({
			...updates,
			name: updates.name?.trim(),
			notes: updates.notes?.trim(),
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

export const removeBucket = authMutation({
	args: { bucketId: v.id("buckets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const existing = await ctx.db.get(args.bucketId);
		if (!existing || existing.userId !== userId)
			throw new Error("Bucket not found");

		if (existing.isArchived) return null;

		await ctx.db.patch(args.bucketId, { isArchived: true });
		return null;
	},
});

export const restoreBucket = authMutation({
	args: { bucketId: v.id("buckets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const existing = await ctx.db.get(args.bucketId);
		if (!existing || existing.userId !== userId)
			throw new Error("Bucket not found");

		if (!existing.isArchived) return null;

		await ctx.db.patch(args.bucketId, { isArchived: false });
		return null;
	},
});

export const listAssets = authQuery({
	args: {
		category: v.optional(assetCategory),
	},
	returns: v.array(assetValidator),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const category = args.category;
		if (category) {
			return await ctx.db
				.query("assets")
				.withIndex("by_userId_and_category", (q) =>
					q.eq("userId", userId).eq("category", category),
				)
				.order("asc")
				.collect();
		}
		return await ctx.db
			.query("assets")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.order("asc")
			.collect();
	},
});

export const createAsset = authMutation({
	args: {
		name: v.string(),
		symbol: v.optional(v.string()),
		category: assetCategory,
		currency: v.optional(v.string()),
		unit: v.optional(v.string()),
	},
	returns: v.id("assets"),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		if (!args.name.trim()) throw new Error("name cannot be empty");
		return await ctx.db.insert("assets", {
			userId,
			...args,
			name: args.name.trim(),
			symbol: args.symbol?.trim(),
			currency: args.currency?.trim(),
			unit: args.unit?.trim(),
		});
	},
});

export const updateAsset = authMutation({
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
		const { userId } = ctx;
		const { assetId, ...updates } = args;

		const existing = await ctx.db.get(assetId);
		if (!existing || existing.userId !== userId)
			throw new Error("Asset not found");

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

export const removeAsset = authMutation({
	args: { assetId: v.id("assets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const existing = await ctx.db.get(args.assetId);
		if (!existing || existing.userId !== userId)
			throw new Error("Asset not found");

		const relatedTx = await ctx.db
			.query("transactions")
			.withIndex("by_userId_and_assetId", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
			)
			.first();

		if (relatedTx) {
			throw new Error(
				"Cannot delete asset with existing transactions. Remove transactions first.",
			);
		}

		const latestPrice = await ctx.db
			.query("priceHistory")
			.withIndex("by_userId_and_assetId_and_recordedAt", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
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

export const listTransactionsByBucket = authQuery({
	args: { bucketId: v.id("buckets") },
	returns: v.array(transactionValidator),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		return await ctx.db
			.query("transactions")
			.withIndex("by_userId_and_bucketId", (q) =>
				q.eq("userId", userId).eq("bucketId", args.bucketId),
			)
			.order("desc")
			.collect();
	},
});

export const listTransactionsByAsset = authQuery({
	args: { assetId: v.id("assets") },
	returns: v.array(transactionValidator),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		return await ctx.db
			.query("transactions")
			.withIndex("by_userId_and_assetId", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
			)
			.order("desc")
			.collect();
	},
});

export const addTransaction = authMutation({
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
		const { userId } = ctx;
		assertPositive("quantity", args.quantity);
		assertNonNegative("price", args.price);
		assertTimestamp("occurredAt", args.occurredAt);
		if (args.fees !== undefined) assertNonNegative("fees", args.fees);

		const [bucket, asset] = await Promise.all([
			ctx.db.get(args.bucketId),
			ctx.db.get(args.assetId),
		]);

		if (!bucket || bucket.userId !== userId)
			throw new Error("Bucket not found");
		if (!asset || asset.userId !== userId) throw new Error("Asset not found");

		return await ctx.db.insert("transactions", {
			userId,
			...args,
			notes: args.notes?.trim(),
		});
	},
});

export const removeTransaction = authMutation({
	args: { transactionId: v.id("transactions") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const existing = await ctx.db.get(args.transactionId);
		if (!existing || existing.userId !== userId) {
			throw new Error("Transaction not found");
		}
		await ctx.db.delete(args.transactionId);
		return null;
	},
});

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
