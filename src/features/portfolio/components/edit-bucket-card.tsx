import type { ComponentProps, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { BucketFields } from "./bucket-fields";

type EditBucketCardProps = {
	isOpen: boolean;
	form: ComponentProps<typeof BucketFields>["form"];
	error: string | null;
	onCancel: () => void;
};

export function EditBucketCard({
	isOpen,
	form,
	error,
	onCancel,
}: EditBucketCardProps) {
	if (!isOpen) {
		return null;
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>ویرایش سبد</CardTitle>
				<CardDescription>
					جزئیات سبد انتخاب‌شده را به‌روزرسانی کنید.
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
						<div className="flex flex-wrap gap-2">
							<form.SubmitButton pendingContent="در حال ذخیره...">
								ذخیره تغییرات
							</form.SubmitButton>
							<Button variant="outline" type="button" onClick={onCancel}>
								انصراف
							</Button>
						</div>
					</form.AppForm>
				</form>
			</CardContent>
		</Card>
	);
}
