// src/utils/findFriendIds.ts

import UserModel, { FriendType } from "../models/User";
import { main } from "../mongoDB/connection";

const getAllFriends = async (currentUserId: string) => {
    await main();

    const currentUser = await UserModel.findOne({
        userId: currentUserId
    }).select("friends").lean();

    if (!currentUser) return [];

    const acceptedFriendEmails = currentUser.friends
        ?.filter((friend: FriendType) => friend.status === "accepted")
        .map((friend: FriendType) => friend.friendEmail) || [];

    const friends = await UserModel.find({
        email: { $in: acceptedFriendEmails }
    }).select("userId").lean();

    return friends.map(friend => friend.userId);
};

export default getAllFriends;