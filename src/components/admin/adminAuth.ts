/**
 * Admin authentication via Amazon Cognito.
 *
 * Uses amazon-cognito-identity-js to authenticate admin users against a
 * Cognito User Pool. Tokens are stored in sessionStorage automatically
 * by the SDK.
 */
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
} from "amazon-cognito-identity-js";

const POOL_ID = import.meta.env.VITE_COGNITO_USER_POOL_ID ?? "";
const CLIENT_ID = import.meta.env.VITE_COGNITO_APP_CLIENT_ID ?? "";
const poolData = { UserPoolId: POOL_ID, ClientId: CLIENT_ID };
const userPool = new CognitoUserPool(poolData);

export interface CognitoLoginResult {
  success: true;
  idToken: string;
}

export interface CognitoNewPasswordRequired {
  success: false;
  newPasswordRequired: true;
  cognitoUser: CognitoUser;
}

export interface CognitoLoginError {
  success: false;
  newPasswordRequired?: false;
  message: string;
}

export type LoginResult =
  | CognitoLoginResult
  | CognitoNewPasswordRequired
  | CognitoLoginError;

/**
 * Authenticate an admin user with email + password.
 * Returns the ID token on success, or an error / new-password-required challenge.
 */
export function login(email: string, password: string): Promise<LoginResult> {
  return new Promise((resolve) => {
    const authDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });

    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    cognitoUser.authenticateUser(authDetails, {
      onSuccess(session: CognitoUserSession) {
        resolve({
          success: true,
          idToken: session.getIdToken().getJwtToken(),
        });
      },
      onFailure(err: Error) {
        resolve({ success: false, message: err.message });
      },
      newPasswordRequired() {
        // Cognito forces a password change on first login when admin-created
        resolve({
          success: false,
          newPasswordRequired: true,
          cognitoUser,
        });
      },
    });
  });
}

/**
 * Complete the new-password-required challenge (first login after admin creates user).
 */
export function completeNewPassword(
  cognitoUser: CognitoUser,
  newPassword: string,
): Promise<LoginResult> {
  return new Promise((resolve) => {
    cognitoUser.completeNewPasswordChallenge(
      newPassword,
      {},
      {
        onSuccess(session: CognitoUserSession) {
          resolve({
            success: true,
            idToken: session.getIdToken().getJwtToken(),
          });
        },
        onFailure(err: Error) {
          resolve({ success: false, message: err.message });
        },
      },
    );
  });
}

/**
 * Get the current valid ID token, refreshing if needed.
 * Returns null if no user is signed in or the session is invalid.
 */
export function getIdToken(): Promise<string | null> {
  return new Promise((resolve) => {
    const currentUser = userPool.getCurrentUser();
    if (!currentUser) {
      resolve(null);
      return;
    }

    currentUser.getSession(
      (err: Error | null, session: CognitoUserSession | null) => {
        if (err || !session || !session.isValid()) {
          resolve(null);
          return;
        }
        resolve(session.getIdToken().getJwtToken());
      },
    );
  });
}

/**
 * Check if an admin user is currently authenticated with a valid session.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const token = await getIdToken();
  return token !== null;
}

/**
 * Sign out the current admin user and clear session storage.
 */
export function logout(): void {
  const currentUser = userPool.getCurrentUser();
  if (currentUser) {
    currentUser.signOut();
  }
}
