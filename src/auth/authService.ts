import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';
import { cognitoConfig } from './cognitoConfig';

const poolData = {
  UserPoolId: cognitoConfig.userPoolId,
  ClientId: cognitoConfig.clientId,
};

const userPool = new CognitoUserPool(poolData);
let currentSession: CognitoUserSession | null = null;

export const signIn = (email: string, password: string): Promise<CognitoUserSession> =>
  new Promise((resolve, reject) => {
    const authenticationDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });
    const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });
    cognitoUser.authenticateUser(authenticationDetails, {
      onSuccess: (session) => {
        currentSession = session;
        resolve(session);
      },
      onFailure: (err) => reject(err),
    });
  });

export const signOut = (): void => {
  const cognitoUser = userPool.getCurrentUser();
  if (cognitoUser) {
    cognitoUser.signOut();
    currentSession = null;
  }
};

export const getTokens = async (): Promise<{ accessToken: string; idToken: string } | null> => {
  if (currentSession && currentSession.isValid()) {
    return {
      accessToken: currentSession.getAccessToken().getJwtToken(),
      idToken: currentSession.getIdToken().getJwtToken(),
    };
  }
  const cognitoUser = userPool.getCurrentUser();
  if (cognitoUser) {
    return new Promise((resolve) => {
      cognitoUser.getSession((err: any, session: CognitoUserSession) => {
        if (err || !session.isValid()) {
          resolve(null);
        } else {
          currentSession = session;
          resolve({
            accessToken: session.getAccessToken().getJwtToken(),
            idToken: session.getIdToken().getJwtToken(),
          });
        }
      });
    });
  }
  return null;
};

export const isAuthenticated = async (): Promise<boolean> => {
  const tokens = await getTokens();
  return !!tokens;
};