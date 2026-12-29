/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { DeviceLockedScreen } from './components/DeviceLockedScreen';
import { PlayerApp } from './components/PlayerApp';
import {
  ensureParticipantSession,
  getAllParticipants,
  getGameState,
  getOrCreateDeviceId,
  getTokenFromUrl,
  readParticipantSession,
  saveParticipantAnswer,
  saveParticipantDetailItem,
  subscribeStore,
} from './store/gameStore';
import type {
  DetailStatus,
  ParticipantRecord,
  ScoreValue,
  SessionAccessStatus,
  UnlockedStage,
} from './types';

function checkIsAdminHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.toLowerCase() === '#admin';
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminHash());
  const [tokenInfo] = useState<{ token: string; isDemo: boolean }>(() => getTokenFromUrl());
  const [deviceId] = useState<string>(() => getOrCreateDeviceId());

  const [unlockedStage, setUnlockedStageState] = useState<UnlockedStage>(
    () => getGameState().unlocked_stage,
  );
  const [allParticipants, setAllParticipants] = useState<ParticipantRecord[]>(() =>
    getAllParticipants(),
  );

  // Bind badge token to current device on initial entry (when NOT in #admin)
  const [sessionState, setSessionState] = useState<{
    status: SessionAccessStatus;
    participant: ParticipantRecord;
  }>(() => {
    if (checkIsAdminHash()) {
      return {
        status: 'ok',
        participant: {
          token: tokenInfo.token,
          device_id: deviceId,
          answers: {},
          total_score: 0,
          updated_at: new Date().toISOString(),
        },
      };
    }
    return ensureParticipantSession(tokenInfo.token, deviceId);
  });

  const syncFromStore = useCallback(() => {
    setUnlockedStageState(getGameState().unlocked_stage);
    setAllParticipants(getAllParticipants());

    const check = readParticipantSession(tokenInfo.token, deviceId);
    if (check.status === 'locked_other_device' && check.participant) {
      setSessionState({ status: 'locked_other_device', participant: check.participant });
      return;
    }

    if (check.participant) {
      // If admin reset device_id to null, re-bind seamlessly while keeping answers
      if (check.participant.device_id === null && !checkIsAdminHash()) {
        const rebound = ensureParticipantSession(tokenInfo.token, deviceId);
        setSessionState(rebound);
      } else {
        setSessionState({ status: 'ok', participant: check.participant });
      }
    } else if (!checkIsAdminHash()) {
      // Record was cleared from admin panel in another tab — re-register fresh empty record
      setSessionState(ensureParticipantSession(tokenInfo.token, deviceId));
    }
  }, [tokenInfo.token, deviceId]);

  useEffect(() => {
    const onHashChange = () => {
      const nextAdmin = checkIsAdminHash();
      setIsAdminRoute(nextAdmin);
      if (!nextAdmin) {
        // Re-verify session upon returning from #admin (supports testing Device Lock immediately)
        const result = ensureParticipantSession(tokenInfo.token, deviceId);
        setSessionState(result);
        setAllParticipants(getAllParticipants());
      }
    };

    window.addEventListener('hashchange', onHashChange);
    const unsubscribe = subscribeStore(syncFromStore);

    return () => {
      window.removeEventListener('hashchange', onHashChange);
      unsubscribe();
    };
  }, [syncFromStore, tokenInfo.token, deviceId]);

  const handleSelectAnswer = useCallback(
    (questionId: string, score: ScoreValue, optionKey?: string) => {
      const result = saveParticipantAnswer(
        tokenInfo.token,
        deviceId,
        questionId,
        score,
        optionKey,
      );
      if (result.status === 'locked_other_device' && result.participant) {
        setSessionState({ status: 'locked_other_device', participant: result.participant });
        return;
      }
      if (result.participant) {
        setSessionState({ status: 'ok', participant: result.participant });
      }
    },
    [tokenInfo.token, deviceId],
  );

  const handleSelectDetailItem = useCallback(
    (questionId: string, itemId: string, status: DetailStatus) => {
      const result = saveParticipantDetailItem(
        tokenInfo.token,
        deviceId,
        questionId,
        itemId,
        status,
      );
      if (result.status === 'locked_other_device' && result.participant) {
        setSessionState({ status: 'locked_other_device', participant: result.participant });
        return;
      }
      if (result.participant) {
        setSessionState({ status: 'ok', participant: result.participant });
      }
    },
    [tokenInfo.token, deviceId],
  );

  const handleExitAdmin = useCallback(() => {
    // Use hash assignment strictly (never History API pushState) for static hosting safety
    window.location.hash = '';
  }, []);

  if (isAdminRoute) {
    return (
      <AdminPanel
        unlockedStage={unlockedStage}
        participants={allParticipants}
        onExitAdmin={handleExitAdmin}
      />
    );
  }

  if (sessionState.status === 'locked_other_device') {
    return <DeviceLockedScreen token={tokenInfo.token} />;
  }

  return (
    <PlayerApp
      token={tokenInfo.token}
      isDemo={tokenInfo.isDemo}
      unlockedStage={unlockedStage}
      participant={sessionState.participant}
      onSelectAnswer={handleSelectAnswer}
      onSelectDetailItem={handleSelectDetailItem}
    />
  );
}
