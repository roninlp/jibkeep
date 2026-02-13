import type { ComponentProps, FormEvent } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { ASSET_CATEGORY_OPTIONS } from "../constants";
import { AssetFields } from "./asset-fields";

type CreateAssetCardProps = {
	form: ComponentProps<typeof AssetFields>["form"];
	error: string | null;
};

export function CreateAssetCard({ form, error }: CreateAssetCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>ایجاد دارایی جدید</CardTitle>
				<CardDescription>
					دارایی‌هایی که در سبدها معامله می‌کنید را ثبت کنید.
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
					<AssetFields form={form} categoryOptions={ASSET_CATEGORY_OPTIONS} />
					{error ? <FieldError errors={[{ message: error }]} /> : null}
					<form.AppForm>
						<form.SubmitButton pendingContent="در حال ایجاد...">
							ایجاد دارایی
						</form.SubmitButton>
					</form.AppForm>
				</form>
			</CardContent>
		</Card>
	);
}
