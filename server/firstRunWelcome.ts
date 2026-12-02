import { getOrCreateSubscription, SubscriptionError } from './subscriptionService.js';
import { readTrialSettings } from './trialSettings.js';
import { stageFor } from '../src/config/subscriptionPolicy.js';
import { PUBLISHED_PLAN_LIMITS_PATH, publishedPlanLimits } from './planLimits.js';
import { DEFAULT_PLAN_LIMITS } from '../src/config/planLimits.js';
import { getAdminAuth, getAdminFirestore } from './firebaseAdmin.js';

// Accounts registered before this feature retain the existing setup flow.
const FEATURE_START = Date.parse('2026-12-02T12:19:00Z');
const starters = [
  { id: 'setup_cash', name: 'Cash', nameAr: 'الكاش', type: 'cash' },
  { id: 'setup_bank', name: 'Bank account', nameAr: 'حساب بنكي', type: 'bank' },
  { id: 'setup_instapay', name: 'InstaPay account', nameAr: 'حساب الإنستاباي', type: 'wallet' },
  { id: 'setup_wallet', name: 'Vodafone Cash', nameAr: 'فودافون كاش', type: 'wallet' },
];

export async function firstRunWelcome(uid: string, acknowledge = false) {
  const db = getAdminFirestore();
  const user = db.collection('users').doc(uid);
  const marker = user.collection('settings').doc('firstRunWelcome');
  const authUser = await getAdminAuth().getUser(uid);
  const created = Date.parse(authUser.metadata.creationTime || '');
  if (!Number.isFinite(created) || created < FEATURE_START) return { status: 'legacy' };
  const trials = await readTrialSettings();
  const subscription = await getOrCreateSubscription(uid, trials, true);
  if (stageFor(subscription, Date.now(), trials) === 'expired') throw new SubscriptionError(403, 'subscription_expired', 'Subscription expired.');
  return db.runTransaction(async tx => {
    const [saved, accounts, transactions, policy] = await Promise.all([
      tx.get(marker), tx.get(user.collection('accounts')), tx.get(user.collection('transactions').limit(1)), tx.get(db.doc(PUBLISHED_PLAN_LIMITS_PATH)),
    ]);
    if (saved.exists) {
      if (acknowledge && saved.get('status') === 'pending') tx.update(marker, { status: 'done' });
      return { status: acknowledge ? 'done' : saved.get('status') };
    }
    if (!accounts.empty || !transactions.empty) return { status: 'legacy' };
    if (acknowledge) return { status: 'legacy' };
    const limits = publishedPlanLimits(policy) ?? DEFAULT_PLAN_LIMITS;
    const stage = stageFor(subscription, Date.now(), trials);
    const max = stage === 'paid' || stage === 'pro-trial' ? limits.proAccounts : limits.basicAccounts;
    if (max < starters.length) throw new SubscriptionError(409, 'plan_accounts_limit', 'Account limit is too low for initial setup.');
    for (const account of starters) tx.create(user.collection('accounts').doc(account.id), { ...account, balance: 1000, currency: 'EGP', userId: uid });
    tx.create(marker, { status: 'pending' });
    return { status: 'pending' };
  });
}
