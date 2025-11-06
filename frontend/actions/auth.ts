"use server";

import { registerUserService } from "@/lib/strapi";
import { FormState, SignupFormSchema } from "@/validations/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import z from "zod";

const cookieconfig = {
  maxAge: 60 * 60 * 24 * 7, // 1 week
  path: "/",
  httpOnly: true,
  domain: process.env.HOST ?? "localhost",
  secure: process.env.NODE_ENV === "production"
};

// export async function registerUserAction(formData: FormData) {
//   console.log("Hello from Register User Action");

//   const fields = {
//     username: formData.get("username") as string,
//     email: formData.get("email") as string,
//     password: formData.get("password") as string
//   };

//   console.log(fields);

//   return;
// }

export async function registerUserAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  console.log("Hello from Register User Action");

  const fields = {
    username: formData.get("username") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string
  };

  const validatedFields = SignupFormSchema.safeParse(fields);

  if (!validatedFields.success) {
    const flattenedErrors = z.flattenError(validatedFields.error);

    console.log("Validation errors:", flattenedErrors.fieldErrors);

    return {
      success: false,
      message: "Validation error",
      strapiErrors: null,
      zodErrors: flattenedErrors.fieldErrors,
      data: fields
    };
  }

  console.log("Validation successful");
  console.log("Fields:", fields);

  const response = await registerUserService(validatedFields.data);

  if (!response || response.error) {
    return {
      success: false,
      message: "Validation error",
      strapiErrors: response?.error,
      zodErrors: null,
      data: fields
    };
  }

  const cookieStore = await cookies();
  cookieStore.set("jwt", response.jwt, cookieconfig);
  redirect("/dashboard");

  // console.log("Registration successfull");

  // return {
  //   success: true,
  //   message: "Registration successfully",
  //   strapiErrors: null,
  //   zodErrors: null,
  //   data: fields
  // };
}
