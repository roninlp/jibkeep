import { ConvexError, v } from "convex/values";
import { authMutation, authQuery } from "../auth";
import { assertNonNegative, assertPositive, assertTimestamp } from "./utils";
import { transactionType, transactionValidator } from "./validators";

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
			throw new ConvexError("Bucket not found");
		if (!asset || asset.userId !== userId)
			throw new ConvexError("Asset not found");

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
			throw new ConvexError("Transaction not found");
		}
		await ctx.db.delete(args.transactionId);
		return null;
	},
});
