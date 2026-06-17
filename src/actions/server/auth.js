"use server";

import { dbConnect } from "@/lib/dbConnect";
import bcrypt from "bcryptjs";


export const postUser = async (payload) => {
    try {
        console.log("Payload", payload);


        // 1. Check if user already exists
        const isExist = await dbConnect("users").findOne({ email: payload.email });
        if (isExist) {

            return {
                success: false,
                message: "User already exists with this email."
            }
        }

        const hashedPassword = await bcrypt.hash(payload.password, 10);

        // 2. Insert new user
        const newUser = {
            name: payload.name,
            email: payload.email,
            contactNo: payload.contactNo,
            bloodgroup: payload.bloodgroup,
            image: payload.image || "",
            password: hashedPassword,
            role: "user",
            provider: "credentials"
        };

        // 3. Send user to Database (MongoDB)
        const result = await dbConnect("users").insertOne(newUser);
        console.log("User inserted with ID:", result.insertedId.toString());

        if(result.acknowledged) {
            return {
                success: true,
                message: "User created successfully!"
            }
        }

    } catch (error) {
        console.error("Error in postUser:", error);
        return {
            success: false,
            message: "An error occurred while creating the user."
        };
    }
}