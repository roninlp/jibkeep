import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

type AuthShellProps = {
	title: string;
	description: string;
	footerText: string;
	footerLinkText: string;
	footerLinkTo: "/signin" | "/signup";
	children: ReactNode;
};

export function AuthShell({
	title,
	description,
	footerText,
	footerLinkText,
	footerLinkTo,
	children,
}: AuthShellProps) {
	return (
		<main className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4">
			<Card className="w-full">
				<CardHeader>
					<CardTitle>{title}</CardTitle>
					<CardDescription>{description}</CardDescription>
				</CardHeader>
				<CardContent>
					{children}
					<p className="mt-4 text-sm text-muted-foreground">
						{footerText} <Link to={footerLinkTo}>{footerLinkText}</Link>
					</p>
				</CardContent>
			</Card>
		</main>
	);
}
