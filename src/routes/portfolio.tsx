import { createFileRoute, redirect } from "@tanstack/react-router";
import { PortfolioPage } from "@/features/portfolio/portfolio-page";

export const Route = createFileRoute("/portfolio")({
	beforeLoad: ({ context }) => {
		if (!context.isAuthenticated) {
			throw redirect({ to: "/signin" });
		}
	},
	component: PortfolioPage,
});
