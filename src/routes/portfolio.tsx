import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { ErrorBoundary } from "@/components/error-boundary";
import { PortfolioPage } from "@/features/portfolio/portfolio-page";
import { api } from "../../convex/_generated/api";

export const Route = createFileRoute("/portfolio")({
	beforeLoad: ({ context }) => {
		if (!context.isAuthenticated) {
			throw redirect({ to: "/signin" });
		}
	},
	loader: async ({ context }) => {
		await Promise.all([
			context.queryClient.ensureQueryData(
				convexQuery(api.portfolio.listActiveBuckets, {}),
			),
			context.queryClient.ensureQueryData(
				convexQuery(api.portfolio.listAssets, {}),
			),
			context.queryClient.ensureQueryData(
				convexQuery(api.portfolio.listAssetPerformance, {}),
			),
		]);
	},
	component: () => (
		<ErrorBoundary>
			<PortfolioPage />
		</ErrorBoundary>
	),
});
