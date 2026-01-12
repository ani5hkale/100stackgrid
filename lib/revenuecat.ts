import { Purchases, LogLevel } from "@revenuecat/purchases-js";

const API_KEY = "test_LKEZaqrAQmLpbsYzIdvIQRlRBff"; // Public test key provided by user

class RevenueCatService {
    private static instance: RevenueCatService;
    private isInitialized = false;

    private constructor() { }

    public static getInstance(): RevenueCatService {
        if (!RevenueCatService.instance) {
            RevenueCatService.instance = new RevenueCatService();
        }
        return RevenueCatService.instance;
    }

    public init() {
        if (this.isInitialized) return;
        Purchases.setLogLevel(LogLevel.Debug);
        Purchases.configure({ apiKey: API_KEY, appUserId: null as any }); // Anonymous ID initially
        this.isInitialized = true;
    }

    public async login(userId: string) {
        this.init();
        try {
            await (Purchases.getSharedInstance() as any).logIn(userId);
        } catch (error) {
            console.error("RevenueCat Login Error:", error);
        }
    }

    public async logout() {
        if (!this.isInitialized) return;
        try {
            await (Purchases.getSharedInstance() as any).logOut();
        } catch (error) {
            console.error("RevenueCat Logout Error:", error);
        }
    }

    public async getOfferings() {
        this.init();
        try {
            const offerings = await Purchases.getSharedInstance().getOfferings();
            return offerings;
        } catch (error) {
            console.error("Error fetching offerings:", error);
            return null;
        }
    }

    public async purchasePackage(rcPackage: any) {
        this.init();
        try {
            const { customerInfo } = await (Purchases.getSharedInstance() as any).purchasePackage(rcPackage);
            return customerInfo;
        } catch (error: any) {
            if (error.userCancelled) {
                console.log("User cancelled purchase");
            } else {
                console.error("Purchase error:", error);
            }
            throw error;
        }
    }

    public async checkEntitlement(entitlementId: string): Promise<boolean> {
        this.init();
        try {
            const customerInfo = await Purchases.getSharedInstance().getCustomerInfo();
            return !!customerInfo.entitlements.active[entitlementId];
        } catch (error) {
            console.error("Error checking entitlement:", error);
            return false;
        }
    }
}

export const revenueCat = RevenueCatService.getInstance();
