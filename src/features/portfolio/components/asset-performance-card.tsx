import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NumberInput } from "@/components/ui/number-input";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "@/components/ui/popover";
import { api } from "../../../../convex/_generated/api";
import type { AssetCategory, AssetId } from "../types";
import {
	formatCurrency,
	formatNumber,
	formatPercent,
	formatTimestamp,
	getAssetCategoryLabel,
} from "../utils";

type AssetPerformanceItem = {
	assetId: AssetId;
	assetName: string;
	assetCategory: AssetCategory;
	assetUnit?: string;
	holdingQuantity: number;
	avgCostPrice: number;
	costBasis: number;
	latestPrice: number | null;
	latestPriceRecordedAt: number | null;
	currentValue: number | null;
	unrealizedPnl: number | null;
	unrealizedPnlPercent: number | null;
};

type AssetPerformanceCardProps = {
	item: AssetPerformanceItem;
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

export function AssetPerformanceCard({ item }: AssetPerformanceCardProps) {
	const queryClient = useQueryClient();
	const [isOpen, setIsOpen] = useState(false);
	const [priceDraft, setPriceDraft] = useState(
		item.latestPrice === null ? "" : String(item.latestPrice),
	);
	const [error, setError] = useState<string | null>(null);

	const recordPriceMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.recordPrice),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: ["assetPerformance"],
			});
			setIsOpen(false);
			setError(null);
		},
		onError: (err) => {
			setError(
				err instanceof Error
					? err.message
					: "خطا در ثبت قیمت. لطفاً دوباره تلاش کنید.",
			);
		},
	});

	const handleOpenChange = (open: boolean) => {
		setIsOpen(open);
		if (open) {
			setPriceDraft(item.latestPrice === null ? "" : String(item.latestPrice));
			setError(null);
		}
	};

	const handleSubmit = () => {
		const rawValue = priceDraft.trim();
		if (!rawValue) {
			setError("قیمت را وارد کنید.");
			return;
		}

		const parsedPrice = Number(rawValue);
		if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
			setError("قیمت باید یک عدد معتبر و غیرمنفی باشد.");
			return;
		}

		recordPriceMutation.mutate({
			assetId: item.assetId,
			price: parsedPrice,
			recordedAt: Date.now(),
			source: "manual-popover",
		});
	};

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
				<Popover open={isOpen} onOpenChange={handleOpenChange}>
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
						<NumberInput
							placeholder="مثال: 1200000"
							value={priceDraft}
							onChange={(value: string) => {
								setPriceDraft(value);
								setError(null);
							}}
						/>
						{error ? <p className="text-xs text-destructive">{error}</p> : null}
						<div className="flex justify-end gap-2">
							<Button
								variant="outline"
								size="sm"
								onClick={() => setIsOpen(false)}
							>
								انصراف
							</Button>
							<Button
								size="sm"
								disabled={recordPriceMutation.isPending}
								onClick={handleSubmit}
							>
								{recordPriceMutation.isPending ? "در حال ثبت..." : "ذخیره"}
							</Button>
						</div>
					</PopoverContent>
				</Popover>
			</div>
		</div>
	);
}
