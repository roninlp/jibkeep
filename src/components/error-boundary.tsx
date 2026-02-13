import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

interface Props {
	children: ReactNode;
	fallback?: ReactNode;
}

interface State {
	hasError: boolean;
	error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
	public state: State = {
		hasError: false,
		error: null,
	};

	public static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}

	public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error("Uncaught error:", error, errorInfo);
	}

	public render() {
		if (this.state.hasError) {
			if (this.props.fallback) {
				return this.props.fallback;
			}

			return (
				<div className="p-6">
					<Card className="max-w-lg mx-auto">
						<CardHeader>
							<CardTitle>خطا در بارگذاری صفحه</CardTitle>
							<CardDescription>
								متأسفانه خطایی رخ داده است. لطفاً صفحه را دوباره بارگذاری کنید.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<p className="text-sm text-muted-foreground">
								{this.state.error?.message || "خطای نامشخص"}
							</p>
							<Button
								onClick={() => {
									this.setState({ hasError: false, error: null });
									window.location.reload();
								}}
							>
								بارگذاری مجدد صفحه
							</Button>
						</CardContent>
					</Card>
				</div>
			);
		}

		return this.props.children;
	}
}
