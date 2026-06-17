"use client"

import { useSession } from "next-auth/react";

const UserCard = () => {

    const session = useSession()

    return (
        <div>
            <p className="text-2xl">
                User-Client
            </p>
            {
                JSON.stringify(session)
            }
        </div>
    );
};

export default UserCard;