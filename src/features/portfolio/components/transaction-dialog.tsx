import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import type { FormEvent, ReactNode } from "react";
import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { useAppForm } from "@/lib/forms/app-form";
import {
	createSchemaValidators,
	toOptionalTrimmedString,
} from "@/lib/forms/form-options";
import { api } from "../../../../convex/_generated/api";
import {
	DEFAULT_TRANSACTION_FORM,
	TRANSACTION_TYPE_OPTIONS,
} from "../constants";
import { transactionFormSchema } from "../schemas";
import type { AssetId, BucketId } from "../types";
import { TransactionFields } from "./transaction-fields";

type TransactionDialogProps = {
	children: ReactNode;
	bucketOptions: Array<{ label: string; value: string }>;
	assetOptions: Array<{ label: string; value: string }>;
	hasRequiredData: boolean;
	onSuccess?: () => void;
};

export function TransactionDialog({
	children,
	bucketOptions,
	assetOptions,
	hasRequiredData,
	onSuccess,
}: TransactionDialogProps) {
	const [open, setOpen] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const addTransactionMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.addTransaction),
	});

	const form = useAppForm({
		defaultValues: DEFAULT_TRANSACTION_FORM,
		validators: createSchemaValidators(transactionFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setError(null);
			try {
				await addTransactionMutation.mutateAsync({
					bucketId: value.bucketId as BucketId,
					assetId: value.assetId as AssetId,
					type: value.type,
					quantity: Number(value.quantity),
					price: Number(value.price),
					fees: parseOptionalNumber(value.fees),
					occurredAt: value.occurredAt.getTime(),
					notes: toOptionalTrimmedString(value.notes),
				});

				// Preserve bucket and asset selection for convenience
				const currentBucketId = value.bucketId;
				const currentAssetId = value.assetId;
				form.reset();
				form.setFieldValue("type", "buy");
				form.setFieldValue("bucketId", currentBucketId);
				form.setFieldValue("assetId", currentAssetId);
				form.setFieldValue("occurredAt", new Date());

				setOpen(false);
				onSuccess?.();
			} catch (err) {
				if (err instanceof Error) {
					setError(err.message);
				} else {
					setError("خطا در ثبت خرید دارایی. لطفاً دوباره تلاش کنید.");
				}
			}
		},
	});

	const handleOpenChange = (newOpen: boolean) => {
		if (!newOpen) {
			setError(null);
			form.reset();
			form.setFieldValue("type", "buy");
			form.setFieldValue("occurredAt", new Date());
		}
		setOpen(newOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger>{children}</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>ثبت خرید دارایی</DialogTitle>
					<DialogDescription>
						خرید دارایی را برای یک سبد ثبت کنید تا در گزارش‌ها و داشبوردهای بعدی
						قابل تحلیل باشد.
					</DialogDescription>
				</DialogHeader>
				{!hasRequiredData ? (
					<p className="text-sm text-muted-foreground">
						برای ثبت خرید، حداقل یک سبد فعال و یک دارایی لازم است.
					</p>
				) : (
					<form
						className="space-y-4"
						onSubmit={(event: FormEvent<HTMLFormElement>) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<TransactionFields
							form={form}
							bucketOptions={bucketOptions}
							assetOptions={assetOptions}
							showTypeField={false}
							transactionTypeOptions={TRANSACTION_TYPE_OPTIONS}
						/>
						{error ? <FieldError errors={[{ message: error }]} /> : null}
						<form.AppForm>
							<form.SubmitButton pendingContent="در حال ثبت...">
								ثبت خرید
							</form.SubmitButton>
						</form.AppForm>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}

function parseOptionalNumber(value: string): number | undefined {
	const trimmed = value.trim();
	if (!trimmed) return undefined;
	const parsed = Number(trimmed);
	return Number.isFinite(parsed) ? parsed : undefined;
}
