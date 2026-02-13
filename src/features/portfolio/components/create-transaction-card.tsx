import type { ComponentProps, FormEvent } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { TRANSACTION_TYPE_OPTIONS } from "../constants";
import type { SelectOption, TransactionType } from "../types";
import { TransactionFields } from "./transaction-fields";

type CreateTransactionCardProps = {
	form: ComponentProps<typeof TransactionFields>["form"];
	error: string | null;
	bucketOptions: Array<{ label: string; value: string }>;
	assetOptions: Array<{ label: string; value: string }>;
	hasRequiredData: boolean;
	showTypeField?: boolean;
	transactionTypeOptions?: Array<SelectOption<TransactionType>>;
};

export function CreateTransactionCard({
	form,
	error,
	bucketOptions,
	assetOptions,
	hasRequiredData,
	showTypeField = true,
	transactionTypeOptions = TRANSACTION_TYPE_OPTIONS,
}: CreateTransactionCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>ثبت تراکنش</CardTitle>
				<CardDescription>
					خرید یا فروش هر دارایی را با سبد مرتبط ثبت کنید.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{!hasRequiredData ? (
					<p className="text-sm text-muted-foreground">
						برای ثبت تراکنش، حداقل یک سبد فعال و یک دارایی لازم است.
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
							showTypeField={showTypeField}
							transactionTypeOptions={transactionTypeOptions}
						/>
						{error ? <FieldError errors={[{ message: error }]} /> : null}
						<form.AppForm>
							<form.SubmitButton pendingContent="در حال ثبت...">
								ثبت تراکنش
							</form.SubmitButton>
						</form.AppForm>
					</form>
				)}
			</CardContent>
		</Card>
	);
}
