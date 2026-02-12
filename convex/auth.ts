import type { GenericCtx } from "@convex-dev/better-auth";
import { createClient } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";
import { ConvexError, v } from "convex/values";
import {
	customAction,
	customCtx,
	customMutation,
	customQuery,
} from "convex-helpers/server/customFunctions";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import {
	type ActionCtx,
	action,
	type MutationCtx,
	mutation,
	type QueryCtx,
	query,
} from "./_generated/server";
import authConfig from "./auth.config";

const siteUrl = process.env.SITE_URL;

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
export const authComponent = createClient<DataModel>(components.betterAuth);

export const createAuth = (ctx: GenericCtx<DataModel>) => {
	return betterAuth({
		baseURL: siteUrl,
		database: authComponent.adapter(ctx),
		// Configure simple, non-verified email/password to get started
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: false,
		},
		plugins: [
			// The Convex plugin is required for Convex compatibility
			convex({ authConfig }),
		],
	});
};

type AuthIdentity = NonNullable<
	Awaited<ReturnType<QueryCtx["auth"]["getUserIdentity"]>>
>;

export const AuthenticationRequired = async ({
	ctx,
}: {
	ctx: QueryCtx | MutationCtx | ActionCtx;
}) => {
	const identity = await ctx.auth.getUserIdentity();
	if (identity === null) {
		throw new ConvexError("Not authenticated!");
	}
	return identity;
};

const authContext = customCtx(
	async (ctx: QueryCtx | MutationCtx | ActionCtx) => {
		const authIdentity: AuthIdentity = await AuthenticationRequired({ ctx });
		return {
			authIdentity,
			userId: authIdentity.tokenIdentifier,
		};
	},
);

export const authQuery = customQuery(query, authContext);

export const authMutation = customMutation(mutation, authContext);

export const authAction = customAction(action, authContext);

// Example function for getting the current user
// Feel free to edit, omit, etc.
export const getCurrentUser = query({
	args: {},
	returns: v.any(),
	handler: async (ctx) => {
		return await authComponent.getAuthUser(ctx);
	},
});
