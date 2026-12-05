import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import process from "node:process";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const providerSettings = {
    google: {
        clientIdEnv: "GOOGLE_CLIENT_ID",
        clientSecretEnv: "GOOGLE_CLIENT_SECRET",
        authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth",
        tokenUrl: "https://oauth2.googleapis.com/token",
        profileUrl: "https://openidconnect.googleapis.com/v1/userinfo",
        scope: "openid email profile"
    },
    github: {
        clientIdEnv: "GITHUB_CLIENT_ID",
        clientSecretEnv: "GITHUB_CLIENT_SECRET",
        authorizationUrl: "https://github.com/login/oauth/authorize",
        tokenUrl: "https://github.com/login/oauth/access_token",
        profileUrl: "https://api.github.com/user",
        scope: "read:user user:email"
    },
    linkedin: {
        clientIdEnv: "LINKEDIN_CLIENT_ID",
        clientSecretEnv: "LINKEDIN_CLIENT_SECRET",
        authorizationUrl: "https://www.linkedin.com/oauth/v2/authorization",
        tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
        profileUrl: "https://api.linkedin.com/v2/userinfo",
        scope: "openid profile email"
    }
};

const providerIdFields = {
    google: "googleId",
    github: "githubId",
    linkedin: "linkedinId"
};
const selectedProviderIds = "+googleId +githubId +linkedinId";
const OAUTH_EXCHANGE_TTL_MS = 60 * 1000;

const getBackendUrl = () =>
    (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`)
        .replace(/\/$/, "");

const getCallbackUrl = (provider) =>
    process.env[`${provider.toUpperCase()}_CALLBACK_URL`] ||
    `${getBackendUrl()}/api/auth/oauth/${provider}/callback`;

const getCredentials = (provider) => {
    if (!Object.prototype.hasOwnProperty.call(providerSettings, provider)) {
        return null;
    }

    const settings = providerSettings[provider];
    const clientId = process.env[settings.clientIdEnv];
    const clientSecret = process.env[settings.clientSecretEnv];
    if (!clientId || !clientSecret) return null;

    return { ...settings, clientId, clientSecret };
};

const getCookie = (req, name) => {
    const cookies = req.headers.cookie || "";
    const entry = cookies
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(`${name}=`));

    return entry ? entry.slice(name.length + 1) : "";
};

const setStateCookie = (res, provider, state) => {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    res.setHeader(
        "Set-Cookie",
        `oauth_state_${provider}=${state}; Path=/api/auth/oauth/${provider}/callback; HttpOnly; SameSite=Lax; Max-Age=600${secure}`
    );
};

const clearStateCookie = (res, provider) => {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    res.setHeader(
        "Set-Cookie",
        `oauth_state_${provider}=; Path=/api/auth/oauth/${provider}/callback; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
    );
};

const statesMatch = (providedState, cookieState) => {
    if (
        typeof providedState !== "string" ||
        typeof cookieState !== "string" ||
        !providedState ||
        !cookieState
    ) return false;
    const provided = Buffer.from(providedState);
    const stored = Buffer.from(cookieState);
    return provided.length === stored.length && timingSafeEqual(provided, stored);
};

const redirectToFrontend = (res, values) => {
    const redirectUrl = new URL("/", process.env.FRONTEND_URL || "http://localhost:5173");
    redirectUrl.hash = new URLSearchParams(values).toString();
    return res.redirect(redirectUrl.toString());
};

const requestJson = async (url, options) => {
    const response = await fetch(url, options);
    let data;
    try {
        data = await response.json();
    } catch {
        throw new Error("OAuth provider returned an invalid response");
    }

    if (!response.ok) {
        throw new Error(`OAuth provider request failed (${response.status})`);
    }
    return data;
};

const exchangeAuthorizationCode = async (provider, config, code) => {
    const body = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: getCallbackUrl(provider)
    });
    const tokenResponse = await requestJson(config.tokenUrl, {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body
    });

    if (!tokenResponse.access_token) {
        throw new Error("OAuth provider did not return an access token");
    }
    return tokenResponse.access_token;
};

const getProviderProfile = async (provider, config, accessToken) => {
    const headers = {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
        "User-Agent": "CodeCollab"
    };

    if (provider === "github") {
        const [profile, emails] = await Promise.all([
            requestJson(config.profileUrl, { headers }),
            requestJson("https://api.github.com/user/emails", { headers })
        ]);
        const verifiedEmail = emails.find((item) => item.primary && item.verified) ||
            emails.find((item) => item.verified);

        return {
            id: String(profile.id || ""),
            email: verifiedEmail?.email || "",
            emailVerified: Boolean(verifiedEmail),
            name: profile.name || profile.login || ""
        };
    }

    const profile = await requestJson(config.profileUrl, { headers });
    return {
        id: String(profile.sub || ""),
        email: profile.email || "",
        emailVerified: profile.email_verified === true,
        name: profile.name || ""
    };
};

const findOrCreateUser = async (provider, profile) => {
    const providerField = providerIdFields[provider];
    const providerId = profile.id;
    const email = typeof profile.email === "string"
        ? profile.email.trim().toLowerCase()
        : "";
    const name = typeof profile.name === "string" ? profile.name.trim() : "";

    if (!providerId || !email || !profile.emailVerified) {
        throw new Error("Provider account must have a verified email address");
    }

    let user = await User.findOne({ [providerField]: providerId })
        .select(selectedProviderIds);

    if (!user) {
        user = await User.findOne({ email }).select(selectedProviderIds);

        if (user && user[providerField] && user[providerField] !== providerId) {
            throw new Error("This email is already linked to another provider account");
        }

        if (!user) {
            user = new User({
                name: name || email.split("@")[0],
                email,
                [providerField]: providerId
            });
        } else {
            user[providerField] = providerId;
        }
        await user.save();
    }

    return user;
};

const start = (req, res) => {
    const provider = String(req.params.provider || "").toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(providerSettings, provider)) {
        return redirectToFrontend(res, { oauthError: "provider_not_supported" });
    }

    const config = getCredentials(provider);
    if (!config) {
        return redirectToFrontend(res, {
            oauthError: `${provider}_not_configured`
        });
    }

    const state = randomBytes(32).toString("hex");
    const authorizationUrl = new URL(config.authorizationUrl);
    authorizationUrl.search = new URLSearchParams({
        client_id: config.clientId,
        redirect_uri: getCallbackUrl(provider),
        response_type: "code",
        scope: config.scope,
        state
    }).toString();

    setStateCookie(res, provider, state);
    return res.redirect(authorizationUrl.toString());
};

const callback = async (req, res) => {
    const provider = String(req.params.provider || "").toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(providerSettings, provider)) {
        return redirectToFrontend(res, { oauthError: "provider_not_supported" });
    }

    const config = getCredentials(provider);
    if (!config) {
        clearStateCookie(res, provider);
        return redirectToFrontend(res, {
            oauthError: `${provider}_not_configured`
        });
    }

    const stateCookie = `oauth_state_${provider}`;
    const storedState = getCookie(req, stateCookie);
    clearStateCookie(res, provider);

    if (!statesMatch(req.query.state, storedState)) {
        return redirectToFrontend(res, { oauthError: "invalid_oauth_state" });
    }
    if (req.query.error) {
        return redirectToFrontend(res, { oauthError: `${provider}_cancelled` });
    }
    if (typeof req.query.code !== "string") {
        return redirectToFrontend(res, { oauthError: `${provider}_failed` });
    }

    try {
        const accessToken = await exchangeAuthorizationCode(
            provider,
            config,
            req.query.code
        );
        const profile = await getProviderProfile(provider, config, accessToken);
        const user = await findOrCreateUser(provider, profile);
        const exchangeCode = randomBytes(32).toString("hex");

        user.oauthExchangeToken = createHash("sha256")
            .update(exchangeCode)
            .digest("hex");
        user.oauthExchangeExpiresAt = new Date(Date.now() + OAUTH_EXCHANGE_TTL_MS);
        await user.save();

        return redirectToFrontend(res, { oauthCode: exchangeCode });
    } catch (error) {
        console.error(`${provider} OAuth callback failed:`, error.message);
        return redirectToFrontend(res, { oauthError: `${provider}_failed` });
    }
};

const exchange = async (req, res) => {
    const { code } = req.body || {};
    if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ message: "OAuth exchange code is required" });
    }

    try {
        const hashedCode = createHash("sha256").update(code.trim()).digest("hex");
        const user = await User.findOneAndUpdate(
            {
                oauthExchangeToken: hashedCode,
                oauthExchangeExpiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    oauthExchangeToken: null,
                    oauthExchangeExpiresAt: null
                }
            },
            { new: true }
        );

        if (!user) {
            return res.status(400).json({
                message: "The sign-in code is invalid or has expired"
            });
        }

        return res.status(200).json({
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("OAuth code exchange failed:", error.message);
        return res.status(500).json({ message: "Unable to complete social sign-in" });
    }
};

export default { start, callback, exchange };
