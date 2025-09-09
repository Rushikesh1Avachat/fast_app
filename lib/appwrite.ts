
import {Account, Client, Databases, Avatars, ID, Query} from "react-native-appwrite";
import {CreateUserParams, SignInParams, GetMenuParams} from "@/type";

export const appwriteConfig = {
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
    platform: "com.jsm.foodordering",
    databaseId: '68bec3c1003e19449491',
    userCollectionId: '68bec411001a89b577b8',
    categoriesCollectionId: '',
    menuCollectionId: '',
    customizationsCollectionId: '',
    menuCustomizationsCollectionId: '',
    bucketId: '',
}

export const client = new Client();
client
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setPlatform(appwriteConfig.platform)

export const account = new Account(client);
export const databases = new Databases(client);
const avatars = new Avatars(client);


// ✅ Create user + auto sign in
export const createUser = async ({ email, password, name }: CreateUserParams) => {
    try {
        const newAccount = await account.create(ID.unique(), email, password, name);
        if (!newAccount) throw new Error("Account creation failed");

        const avatarUrl = avatars.getInitialsURL(name);

        // Create DB profile
        const userDoc = await databases.createDocument(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            ID.unique(),
            { email, name, accountId: newAccount.$id, avatar: avatarUrl }
        );

        // Auto sign in
        await signIn({ email, password });

        return userDoc;
    } catch (e: any) {
        throw new Error(e.message || "Error creating user");
    }
};

// ✅ Sign in and return session
export const signIn = async ({ email, password }: SignInParams) => {
    try {
        const session = await account.createEmailPasswordSession(email, password);
        return session;
    } catch (e: any) {
        throw new Error(e.message || "Error signing in");
    }
};

// ✅ Get current logged in user
export const getCurrentUser = async () => {
    try {
        const currentAccount = await account.get(); // fails if no session
        if (!currentAccount) return null;

        const currentUser = await databases.listDocuments(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            [Query.equal("accountId", currentAccount.$id)]
        );

        if (!currentUser || currentUser.total === 0) return null;

        return currentUser.documents[0];
    } catch (e: any) {
        // 👇 handle "guests missing scopes" gracefully
        if (e?.message?.includes("missing scopes")) {
            return null;
        }

        console.log("getCurrentUser error:", e);
        return null;
    }
};

// export const getMenu = async ({ category, query }: GetMenuParams) => {
//     try {
//         const queries: string[] = [];
//
//         if(category) queries.push(Query.equal('categories', category));
//         if(query) queries.push(Query.search('name', query));
//
//         const menus = await databases.listDocuments(
//             appwriteConfig.databaseId,
//             appwriteConfig.menuCollectionId,
//             queries,
//         )
//
//         return menus.documents;
//     } catch (e) {
//         throw new Error(e as string);
//     }
// }
//
// export const getCategories = async () => {
//     try {
//         const categories = await databases.listDocuments(
//             appwriteConfig.databaseId,
//             appwriteConfig.categoriesCollectionId,
//         )
//
//         return categories.documents;
//     } catch (e) {
//         throw new Error(e as string);
//     }
// }