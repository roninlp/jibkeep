import { ConvexError, v } from "convex/values";
import { authMutation, authQuery } from "../auth";
import { stripUndefined } from "./utils";
import { bucketValidator } from "./validators";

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
		if (!args.name.trim()) throw new ConvexError("name cannot be empty");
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
			throw new ConvexError("Bucket not found");

		const cleanUpdates = stripUndefined({
			...updates,
			name: updates.name?.trim(),
			notes: updates.notes?.trim(),
		});

		if ("name" in cleanUpdates && !cleanUpdates.name) {
			throw new ConvexError("name cannot be empty");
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
			throw new ConvexError("Bucket not found");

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
			throw new ConvexError("Bucket not found");

		if (!existing.isArchived) return null;

		await ctx.db.patch(args.bucketId, { isArchived: false });
		return null;
	},
});
