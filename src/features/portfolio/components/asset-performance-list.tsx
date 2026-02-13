import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { api } from "../../../../convex/_generated/api";
import { AssetPerformanceCard } from "./asset-performance-card";

export function AssetPerformanceList() {
	const { data: assetPerformance = [] } = useSuspenseQuery(
		convexQuery(api.portfolio.listAssetPerformance, {}),
	);

	if (assetPerformance.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>وضعیت همه دارایی‌ها</CardTitle>
				</CardHeader>
				<CardContent>
					<Empty>
						<EmptyHeader>
							<EmptyTitle>دارایی‌ای برای تحلیل وجود ندارد</EmptyTitle>
							<EmptyDescription>
								بعد از ایجاد دارایی و ثبت تراکنش، سود/زیان اینجا نمایش داده
								می‌شود.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>وضعیت همه دارایی‌ها</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				{assetPerformance.map((item) => (
					<AssetPerformanceCard key={item.assetId} item={item} />
				))}
			</CardContent>
		</Card>
	);
}
