import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "@/components/ui/popover";
import type { AssetPerformance } from "../types";
import {
	formatCurrency,
	formatNumber,
	formatPercent,
	formatTimestamp,
	getAssetCategoryLabel,
} from "../utils";

type AssetPerformanceCardProps = {
	item: AssetPerformance;
	isPricePopoverOpen: boolean;
	priceDraft: string;
	priceError: string | null;
	isSubmitting: boolean;
	onOpenPricePopover: () => void;
	onClosePricePopover: () => void;
	onPriceDraftChange: (value: string) => void;
	onSubmitPrice: () => void;
};

function getPnlClassName(unrealizedPnl: number | null): string {
	if (unrealizedPnl === null) return "text-muted-foreground";
	if (unrealizedPnl > 0) return "text-primary";
	if (unrealizedPnl < 0) return "text-destructive";
	return "text-foreground";
}

function getPnlBadgeVariant(
	unrealizedPnl: number | null,
): "outline" | "destructive" | "accent" {
	if (unrealizedPnl === null) return "outline";
	if (unrealizedPnl < 0) return "destructive";
	return "accent";
}

function getPnlLabel(unrealizedPnl: number | null): string {
	if (unrealizedPnl === null) return "قیمت ثبت نشده";
	if (unrealizedPnl >= 0) return "در سود";
	return "در زیان";
}

export function AssetPerformanceCard({
	item,
	isPricePopoverOpen,
	priceDraft,
	priceError,
	isSubmitting,
	onOpenPricePopover,
	onClosePricePopover,
	onPriceDraftChange,
	onSubmitPrice,
}: AssetPerformanceCardProps) {
	const pnlClassName = getPnlClassName(item.unrealizedPnl);

	return (
		<div className="rounded-lg border p-3 space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="space-y-1">
					<p className="font-medium">{item.assetName}</p>
					<p className="text-xs text-muted-foreground">
						{getAssetCategoryLabel(item.assetCategory)}
						{item.assetUnit ? ` • ${item.assetUnit}` : ""}
					</p>
				</div>
				<Badge variant={getPnlBadgeVariant(item.unrealizedPnl)}>
					{getPnlLabel(item.unrealizedPnl)}
				</Badge>
			</div>

			<div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-3">
				<p>موجودی: {formatNumber(item.holdingQuantity)}</p>
				<p>میانگین خرید: {formatCurrency(item.avgCostPrice)}</p>
				<p>بهای تمام‌شده: {formatCurrency(item.costBasis)}</p>
				<p>
					قیمت روز:{" "}
					{item.latestPrice === null ? "—" : formatCurrency(item.latestPrice)}
				</p>
				<p>
					ارزش فعلی:{" "}
					{item.currentValue === null ? "—" : formatCurrency(item.currentValue)}
				</p>
				<p className={pnlClassName}>
					سود/زیان:{" "}
					{item.unrealizedPnl === null
						? "—"
						: formatCurrency(item.unrealizedPnl)}
					{item.unrealizedPnlPercent === null
						? ""
						: ` (${formatPercent(item.unrealizedPnlPercent)})`}
				</p>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-2 pt-1">
				<p className="text-xs text-muted-foreground">
					آخرین بروزرسانی قیمت:{" "}
					{item.latestPriceRecordedAt
						? formatTimestamp(item.latestPriceRecordedAt)
						: "ثبت نشده"}
				</p>
				<Popover
					open={isPricePopoverOpen}
					onOpenChange={(open) => {
						if (open) {
							onOpenPricePopover();
						} else {
							onClosePricePopover();
						}
					}}
				>
					<PopoverTrigger>
						<Button variant="outline" size="sm">
							ثبت/تغییر قیمت روز
						</Button>
					</PopoverTrigger>
					<PopoverContent className="w-80 space-y-3">
						<PopoverHeader>
							<PopoverTitle>قیمت روز {item.assetName}</PopoverTitle>
							<PopoverDescription>
								قیمت واحد را به تومان ثبت کنید.
							</PopoverDescription>
						</PopoverHeader>
						<Input
							type="number"
							min={0}
							step="any"
							placeholder="مثال: 1200000"
							value={priceDraft}
							onChange={(event) =>
								onPriceDraftChange(event.currentTarget.value)
							}
						/>
						{priceError ? (
							<p className="text-xs text-destructive">{priceError}</p>
						) : null}
						<div className="flex justify-end gap-2">
							<Button variant="outline" size="sm" onClick={onClosePricePopover}>
								انصراف
							</Button>
							<Button size="sm" disabled={isSubmitting} onClick={onSubmitPrice}>
								{isSubmitting ? "در حال ثبت..." : "ذخیره"}
							</Button>
						</div>
					</PopoverContent>
				</Popover>
			</div>
		</div>
	);
}
