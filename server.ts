import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { interpretNaturalLanguageWithGemini } from './server/geminiService';
import { readGeminiUsage } from './server/geminiUsage';
import { diagnoseGeminiConnection } from './server/geminiDiagnostic';
import { GEMINI_MODEL_OPTIONS, getGeminiAdminSettings, setSelectedGeminiModel } from './server/geminiSettings';
import {
  applyAffiliateCode,
  getOrCreateSubscription,
  SubscriptionError,
  verifyAuthenticatedUser,
} from './server/subscriptionService';

dotenv.config();

// In bundled CJS or tsx dev mode, safely resolve directory path
const currentDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  // 1. Health Check Route
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get(['/offers/share/:lang/:id', '/offers/share/:lang/:id/image', '/s/:id', '/s/:id/i', '/s/en/:id', '/s/en/:id/i'], async (req, res) => {
    const { renderOfferShare } = await import('./server/offerShare.js');
    if (typeof req.params.id !== 'string') return res.sendStatus(404);
    const compact = req.path.startsWith('/s/');
    const image = req.path.endsWith('/image') || req.path.endsWith('/i');
    const lang = compact ? (req.path.startsWith('/s/en/') ? 'en' : 'ar') : String(req.params.lang ?? 'ar');
    const id = compact ? (await import('./src/utils/offerShare.js')).expandOfferId(req.params.id) : req.params.id;
    if (!id) return res.sendStatus(404);
    try {
      const { body } = await renderOfferShare(id, lang, `${req.protocol}://${req.get('host')}`, image);
      return res.status(body === null ? 404 : 200).type(image ? 'image/jpeg' : 'html').send(body ?? '');
    } catch {
      return res.status(503).json({ ok: false, error: 'offer_preview_unavailable' });
    }
  });

  // Unified authenticated backend gateway for all product operations.
  app.post('/api/gateway', async (req, res) => {
    try {
      if (req.body?.action === 'siteVisits.record') {
        const { recordSiteVisit } = await import('./server/siteVisits.js');
        const data = await recordSiteVisit(req.headers.origin, req.headers.host, req.body.payload?.browserId, undefined, req.body.payload?.demoUsed === true);
        return res.status(200).json({ ok: true, data });
      }

      if (req.body?.action === 'app.identity.get') {
        const { getAppIdentity } = await import('./server/appIdentity.js');
        return res.json({ ok: true, data: await getAppIdentity() });
      }
      if (req.body?.action === 'subscription.publicBasicTrial') {
        const { readTrialSettings } = await import('./server/trialSettings.js');
        const { basicDays } = await readTrialSettings();
        return res.status(200).json({ ok: true, data: { basicDays } });
      }
      if (req.body?.action === 'ads.demoEngagement') {
        const { readDemoOfferEngagement } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await readDemoOfferEngagement() });
      }
      if (req.body?.action === 'ads.view') {
        const { recordOfferCardView } = await import('./server/offerAds.js');
        await recordOfferCardView(req.body.payload || {});
        return res.json({ ok: true });
      }
      if (req.body?.action === 'ads.categories') {
        const { readOfferCategories } = await import('./server/offerCategories.js');
        return res.status(200).json({ ok: true, data: await readOfferCategories() });
      }
      if (req.body?.action === 'ads.list' || req.body?.action === 'ads.detail') {
        const { readPublicOfferAds } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await readPublicOfferAds(req.body.action, req.body.payload || {}) });
      }
      if (typeof req.body?.action === 'string' && req.body.action.startsWith('vipPush.')) {
        const { vipPushActions, isVipPushOrigin, vipPushAction } = await import('./server/vipPush.js');
        if (!vipPushActions.has(req.body.action)) return res.status(400).json({ ok: false, error: 'invalid_gateway_action' });
        if (!isVipPushOrigin(req.headers.origin, req.headers.host)) return res.status(403).json({ ok: false, error: 'invalid_origin' });
        res.setHeader('Cache-Control', 'no-store');
        const ip = req.ip || '';
        return res.status(200).json({ ok: true, data: await vipPushAction(req.body.action, req.body.payload || {}, ip) });
      }

      const user = await verifyAuthenticatedUser(req);
      const action = req.body?.action;
      const payload = req.body?.payload || {};

      if (typeof action !== 'string') {
        return res.status(400).json({ ok: false, error: 'invalid_gateway_action', message: 'A valid gateway action is required.' });
      }

      if (action.startsWith('subscriptionPayment.') || action.startsWith('admin.subscriptionPayment.')) {
        const { subscriptionPayment } = await import('./server/subscriptionPayments.js');
        return res.json({ ok: true, data: await subscriptionPayment(action, user, payload) });
      }

      if (action === 'admin.identity.signUpload' || action === 'admin.identity.save') {
        if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
        const { signBrandIconUpload, saveAppIdentity } = await import('./server/appIdentity.js');
        const data = action === 'admin.identity.signUpload' ? signBrandIconUpload(payload) : await saveAppIdentity(payload, user.uid);
        return res.json({ ok: true, data });
      }
      if (action === 'admin.ads.view' || action === 'admin.ads.demoEngagement') {
        if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
        const { recordOfferCardView, readDemoOfferEngagement } = await import('./server/offerAds.js');
        const data = action === 'admin.ads.view' ? await recordOfferCardView(payload) : await readDemoOfferEngagement(true);
        return res.json({ ok: true, data });
      }
      if (action === 'admin.ads.categories.manage') {
        if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
        const { manageOfferCategories } = await import('./server/offerCategories.js');
        return res.status(200).json({ ok: true, data: await manageOfferCategories(payload) });
      }
      if (action === 'admin.ads.listWithViews') {
        if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
        const { readPublishedOffers } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await readPublishedOffers(true) });
      }
      if (action === 'ads.reactions' || action === 'ads.react') {
        const { readMyOfferReactions, setOfferReaction } = await import('./server/offerAds.js');
        const data = action === 'ads.reactions' ? await readMyOfferReactions(user.uid) : await setOfferReaction(user.uid, payload);
        return res.json({ ok: true, data });
      }
      if (action === 'ads.mine') {
        const { readMyOfferAds } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await readMyOfferAds(user.uid) });
      }
      if (action === 'ads.paidAvailability' || action === 'ads.paidPrices' || action === 'ads.lockPrice' || action === 'ads.resumePayment' || action === 'ads.paymentContact' || action === 'ads.freePolicy' || action === 'ads.freeEligibility' || action === 'ads.prepare' || action === 'ads.submit' || action === 'ads.cancel' || action === 'ads.renewal' || action === 'ads.deleteExpired') {
        const { sendOfferAd } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await sendOfferAd(action, user.uid, payload, undefined, user.email?.trim().toLowerCase() === 'waelvts@gmail.com') });
      }
      if (/^ads[.]edit[.](read|prepare|save)$/.test(action)) {
        if (user.email?.trim().toLowerCase() === 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_edit_direct' });
        const { editOwnOfferAd } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await editOwnOfferAd(action, user.uid, payload) });
      }
      if (action === 'admin.ads.editRequests.list' || action === 'admin.ads.editRequests.review') {
        if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
        const { reviewOfferAdEdits } = await import('./server/offerAds.js');
        return res.json({ ok: true, data: await reviewOfferAdEdits(action, payload) });
      }
      if (action === 'admin.ads.list' || action === 'admin.ads.review' || action === 'admin.ads.policy' || action === 'admin.ads.uploadStats' || action === 'admin.ads.prices' || /^admin[.]ads[.]edit[.](read|prepare|save)$/.test(action)) {
        if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
        const { reviewOfferAds, editOwnOfferAd } = await import('./server/offerAds.js');
        const data = await (action.startsWith('admin.ads.edit.') ? editOwnOfferAd : reviewOfferAds)(action, user.uid, payload);
        if (action === 'admin.ads.review' && payload.status === 'approved' && typeof payload.id === 'string') {
          const { vipPushKey, deliverVipPush } = await import('./server/vipPush.js');
          if (vipPushKey()) void deliverVipPush(undefined, undefined, payload.id).catch(() => console.error('VIP notification delivery failed'));
        }
        return res.json({ ok: true, data });
      }

      if (action === 'appLock.status' || action === 'appLock.enable' || action === 'appLock.verify' || action === 'appLock.disable' || action === 'appLock.change' || action === 'appLock.timeout' || action === 'appLock.toggle') {
        const { appLockAction } = await import('./server/appLock');
        return res.json({ ok: true, data: await appLockAction(user.uid, action, payload) });
      }
      if (action === 'reminders.monthSummary') {
        const { monthlyReminderSummary } = await import('./server/reminderService');
        return res.json({ ok: true, data: await monthlyReminderSummary(user.uid) });
      }
      if (action === 'reminders.list' || action === 'reminders.create' || action === 'reminders.update' || action === 'reminders.toggle' || action === 'reminders.delete' || action === 'reminders.alert') {
        const { reminderAction } = await import('./server/reminderService');
        const result = await reminderAction(user.uid, action, payload);
        return res.json({ ok: true, data: result });
      }

      switch (action) {
        case 'subscription.trialSettings': {
          const { ensureTrialAccess } = await import('./server/trialAccessBootstrap');
          const { readTrialSettings, trialSettingsResponse } = await import('./server/trialSettings');
          const { syncDirectoryUser } = await import('./server/userDirectory');
          await syncDirectoryUser(user.uid).catch(error => console.error('[directory] sync failed', error));
          await ensureTrialAccess(user.uid);
          const { basicDays } = await readTrialSettings();
          return res.json({ ok: true, data: trialSettingsResponse({ basicDays }) });
        }
        case 'app.presence': {
          const { recordPresence } = await import('./server/presence');
          await recordPresence(user.uid);
          return res.json({ ok: true });
        }
        case 'admin.directory.backfill': {
          const { backfillUserDirectory } = await import('./server/userDirectory');
          return res.json({ ok: true, data: await backfillUserDirectory(user, payload.pageToken) });
        }
        case 'admin.directory.count': {
          const { countUserDirectory } = await import('./server/userDirectory');
          return res.json({ ok: true, data: await countUserDirectory(user) });
        }
        case 'app.installSeen': {
          const { recordSignedInInstallation } = await import('./server/adminUsers');
          return res.json({ ok: true, data: await recordSignedInInstallation(user.uid, payload) });
        }
        case 'admin.users.list': {
          const { listAppUsers } = await import('./server/adminUsers');
          return res.json({ ok: true, data: await listAppUsers(user, payload) });
        }
        case 'admin.grant.get': {
          const { getFreeGrant } = await import('./server/grantService');
          return res.json({ ok: true, data: await getFreeGrant(user, payload) });
        }
        case 'admin.grant.set': {
          const { setFreeGrant } = await import('./server/grantService');
          return res.json({ ok: true, data: await setFreeGrant(user, payload) });
        }
        case 'admin.grant.end': {
          const { endFreeGrant } = await import('./server/grantService');
          return res.json({ ok: true, data: await endFreeGrant(user, payload) });
        }
        case 'admin.aiQuota.get': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
          const { readAiDailyLimits } = await import('./server/aiQuota');
          return res.json({ ok: true, data: await readAiDailyLimits() });
        }
        case 'admin.aiQuota.save': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
          const { saveAiDailyLimits } = await import('./server/aiQuota');
          return res.json({ ok: true, data: await saveAiDailyLimits(payload, user.uid) });
        }
        case 'ai.quota.reserveLocal': {
          const { reserveAiQuota } = await import('./server/aiQuota');
          return res.json({ ok: true, data: await reserveAiQuota(user.uid, payload.text, true) });
        }
        case 'ai.quota.status': {
          const { readOwnAiQuota } = await import('./server/aiQuota');
          return res.json({ ok: true, data: await readOwnAiQuota(user.uid) });
        }
        case 'admin.users.countFiltered': {
          const { countFilteredUsers } = await import('./server/adminUsers');
          return res.json({ ok: true, data: await countFilteredUsers(user, payload) });
        }
        case 'admin.users.setDisabled': {
          const { changeAppUserAccess } = await import('./server/adminUsers');
          return res.json({ ok: true, data: await changeAppUserAccess(user, payload) });
        }
        case 'admin.users.deleteAuth': {
          const { deleteAppUserIdentity } = await import('./server/adminUsers');
          return res.json({ ok: true, data: await deleteAppUserIdentity(user, payload) });
        }
        case 'fx.get': {
          const { getExchangeRateWidget } = await import('./server/exchangeRates');
          return res.json({ ok: true, data: await getExchangeRateWidget(user.uid) });
        }
        case 'fx.select': {
          const { changeExchangeRateWidget } = await import('./server/exchangeRates');
          return res.json({ ok: true, data: await changeExchangeRateWidget(user.uid, payload) });
        }
        case 'siteVisits.activity': {
          if (user.signInProvider !== 'google.com') return res.status(403).json({ ok: false, error: 'google_sign_in_required' });
          const { recordInteractiveActivity } = await import('./server/siteVisits.js');
          return res.status(200).json({ ok: true, data: await recordInteractiveActivity(user.uid) });
        }
        case 'siteVisits.return': {
          if (user.signInProvider !== 'google.com') return res.status(403).json({ ok: false, error: 'google_sign_in_required' });
          const { recordExpenseReturn } = await import('./server/siteVisits.js');
          return res.json({ ok: true, data: await recordExpenseReturn(user.uid) });
        }
        case 'admin.siteVisits.get': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
          const { readSiteVisits } = await import('./server/siteVisits.js');
          return res.status(200).json({ ok: true, data: await readSiteVisits(payload.date) });
        }
        case 'admin.aiUsage': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') {
            return res.status(403).json({ ok: false, error: 'admin_only' });
          }
          return res.json({ ok: true, data: await readGeminiUsage() });
        }
        case 'admin.aiDiagnose': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') {
            return res.status(403).json({ ok: false, error: 'admin_only' });
          }
          return res.json({ ok: true, data: await diagnoseGeminiConnection() });
        }
        case 'admin.aiSettings': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
          return res.json({ ok: true, data: await getGeminiAdminSettings() });
        }
        case 'admin.aiSetModel': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ ok: false, error: 'admin_only' });
          const id = payload.modelId;
          if (typeof id !== 'string' || !GEMINI_MODEL_OPTIONS.some(m => m.id === id)) return res.status(400).json({ ok: false, error: 'invalid_model_selection' });
          const test = await diagnoseGeminiConnection(id);
          if (!test.success) return res.status(422).json({ ok: false, error: 'model_test_failed', data: test, message: 'Selected AI model failed its connectivity test. The active model was not changed.' });
          return res.json({ ok: true, data: await setSelectedGeminiModel(id) });
        }
        case 'feedback.config': {
          const { getFeedbackSettings } = await import('./server/analyzerFeedback');
          return res.json({ ok:true, data:await getFeedbackSettings() });
        }
        case 'feedback.submit': {
          const { submitFeedback } = await import('./server/analyzerFeedback');
          return res.json({ ok:true, data:await submitFeedback(payload, user.uid) });
        }
        case 'admin.feedbackSettings': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ok:false,error:'admin_only'});
          const { updateFeedbackSettings } = await import('./server/analyzerFeedback');
          return res.json({ ok:true, data:await updateFeedbackSettings(payload) });
        }
        case 'admin.feedbackReports': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ok:false,error:'admin_only'});
          const { listFeedbackReports } = await import('./server/analyzerFeedback');
          return res.json({ ok:true, data:await listFeedbackReports() });
        }
        case 'admin.feedbackUpdateStatus': {
          if (user.email?.trim().toLowerCase() !== 'waelvts@gmail.com') return res.status(403).json({ok:false,error:'admin_only'});
          const { updateFeedbackStatus } = await import('./server/analyzerFeedback');
          return res.json({ ok:true, data:await updateFeedbackStatus(payload) });
        }
        case 'financial.firstRun':
        case 'financial.firstRun.acknowledge': {
          const { firstRunWelcome } = await import('./server/firstRunWelcome.js');
          return res.json({ ok: true, data: await firstRunWelcome(user.uid, action === 'financial.firstRun.acknowledge') });
        }
        case 'financial.transaction.create': {
          const { saveFinancialTransaction } = await import('./server/financialTransactions.js');
          return res.json({ ok: true, data: await saveFinancialTransaction(user.uid, payload) });
        }
        case 'subscription.get': {
          const subscription = await getOrCreateSubscription(user.uid);
          return res.json({ ok: true, data: { subscription } });
        }
        case 'subscription.applyAffiliate': {
          const subscription = await applyAffiliateCode(user.uid, payload.code);
          return res.json({ ok: true, data: { subscription } });
        }
        case 'ai.interpret': {
          const { text, accounts, categories, currentDateTime, userTimezone, lang, currentProposal, learnedMemory } = payload;
          if (!text || typeof text !== 'string') {
            return res.status(400).json({ ok: false, error: 'invalid_ai_input', message: 'Missing or invalid text.' });
          }
          const { reserveAiQuota } = await import('./server/aiQuota');
          const reservation = await reserveAiQuota(user.uid, text, false);
          const result = await interpretNaturalLanguageWithGemini({
            text,
            accounts: Array.isArray(accounts) ? accounts : [],
            categories: Array.isArray(categories) ? categories : [],
            currentDateTime: currentDateTime || new Date().toISOString(),
            userTimezone: userTimezone || 'Africa/Cairo',
            lang: lang || 'ar',
            currentProposal,
            learnedMemory: Array.isArray(learnedMemory) ? learnedMemory : [],
          }).catch(error => {
            if (!(error instanceof Error) || error.message !== 'gemini_unavailable') throw error;
            throw new SubscriptionError(503, 'gemini_unavailable', 'AI is temporarily unavailable.');
          });
          if (reservation.operation === 'entry' && result.intent === 'CREATE_TRANSACTION' && result.transaction) {
            const { issueAiEntryTicket } = await import('./server/financialTransactions.js');
            const entryTicket = await issueAiEntryTicket(user.uid, reservation.day);
            return res.json({ ok: true, data: { ...result, entryTicket } });
          }
          return res.json({ ok: true, data: result });
        }
        default:
          return res.status(404).json({ ok: false, error: 'gateway_action_not_found', message: 'The requested gateway action is not available.' });
      }
    } catch (err: any) {
      const known = err instanceof SubscriptionError ? err : null;
      console.error('Gateway operation error:', known?.code || err?.message || err);
      res.status(known?.statusCode || 500).json({
        ok: false,
        error: known?.code || 'gateway_operation_failed',
        message: known?.message || 'The gateway operation could not be completed.',
      });
    }
  });

  // 3. Vite Middleware (Dev) or Static Assets (Prod)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({
          ok: false,
          error: 'api_route_not_found',
          message: 'Use the unified /api/gateway endpoint.',
        });
      }
      if (req.method !== 'GET') {
        return res.status(404).end();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
