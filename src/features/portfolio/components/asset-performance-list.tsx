import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import type { AssetId, AssetPerformance } from "../types";
import { AssetPerformanceCard } from "./asset-performance-card";

type AssetPerformanceListProps = {
	assetPerformance: Array<AssetPerformance>;
	openPopoverAssetId: AssetId | null;
	priceDraftByAssetId: Record<string, string>;
	priceErrorByAssetId: Record<string, string | null>;
	isSubmitting: boolean;
	onOpenPricePopover: (assetId: AssetId, latestPrice: number | null) => void;
	onClosePricePopover: (assetId: AssetId) => void;
	onPriceDraftChange: (assetId: AssetId, value: string) => void;
	onSubmitPrice: (assetId: AssetId) => void;
};

export function AssetPerformanceList({
	assetPerformance,
	openPopoverAssetId,
	priceDraftByAssetId,
	priceErrorByAssetId,
	isSubmitting,
	onOpenPricePopover,
	onClosePricePopover,
	onPriceDraftChange,
	onSubmitPrice,
}: AssetPerformanceListProps) {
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
					<AssetPerformanceCard
						key={item.assetId}
						item={item}
						isPricePopoverOpen={openPopoverAssetId === item.assetId}
						priceDraft={priceDraftByAssetId[item.assetId] ?? ""}
						priceError={priceErrorByAssetId[item.assetId] ?? null}
						isSubmitting={isSubmitting}
						onOpenPricePopover={() =>
							onOpenPricePopover(item.assetId, item.latestPrice)
						}
						onClosePricePopover={() => onClosePricePopover(item.assetId)}
						onPriceDraftChange={(value) =>
							onPriceDraftChange(item.assetId, value)
						}
						onSubmitPrice={() => onSubmitPrice(item.assetId)}
					/>
				))}
			</CardContent>
		</Card>
	);
}
