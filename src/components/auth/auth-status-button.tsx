import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function AuthStatusButton() {
	const navigate = useNavigate();
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();
	const isAuthenticated = !!session?.user;

	const signOutMutation = useMutation({
		mutationFn: async () => {
			const { error } = await authClient.signOut();
			if (error) {
				throw new Error(error.message);
			}
			await navigate({ to: "/signin" });
		},
	});

	const handleClick = () => {
		if (isAuthenticated) {
			void signOutMutation.mutateAsync();
			return;
		}
		void navigate({ to: "/signin" });
	};

	const userName = session?.user?.name ?? "کاربر";

	const buttonText = isSessionPending
		? "..."
		: isAuthenticated
			? signOutMutation.isPending
				? "در حال خروج..."
				: "خروج"
			: "ورود";

	return (
		<div className="flex items-center gap-3">
			{isAuthenticated ? (
				<p className="text-xs text-muted-foreground">{userName}</p>
			) : null}
			<Button
				variant="outline"
				size="sm"
				disabled={isSessionPending || signOutMutation.isPending}
				onClick={handleClick}
			>
				{buttonText}
			</Button>
		</div>
	);
}
