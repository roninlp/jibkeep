import type { ComponentProps, FormEvent } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { BucketFields } from "./bucket-fields";

type CreateBucketCardProps = {
	form: ComponentProps<typeof BucketFields>["form"];
	error: string | null;
};

export function CreateBucketCard({ form, error }: CreateBucketCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>ایجاد سبد جدید</CardTitle>
				<CardDescription>
					برای سازمان‌دهی دارایی‌ها یک سبد جدید اضافه کنید.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					className="space-y-4"
					onSubmit={(event: FormEvent<HTMLFormElement>) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<BucketFields
						form={form}
						nameLabel="نام سبد"
						notesLabel="یادداشت"
						notesPlaceholder="توضیح کوتاه درباره این سبد"
					/>
					{error ? <FieldError errors={[{ message: error }]} /> : null}
					<form.AppForm>
						<form.SubmitButton pendingContent="در حال ایجاد...">
							ایجاد سبد
						</form.SubmitButton>
					</form.AppForm>
				</form>
			</CardContent>
		</Card>
	);
}
