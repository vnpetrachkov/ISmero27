/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { DeviceLockedScreen } from './components/DeviceLockedScreen';
import { PlayerApp } from './components/PlayerApp';
import { TestingGuide } from './components/TestingGuide';
import {
  ensureParticipantSession,
  getAllParticipants,
  getGameState,
  getOrCreateDeviceId,
  getTokenFromUrl,
  readParticipantSession,
  saveParticipantAnswer,
  saveParticipantDetailItem,
  saveParticipantSziBlockers,
  subscribeStore,
} from './store/gameStore';
import { SZI_BLOCKER_OPTIONS } from './data/questions';
import type {
  DetailStatus,
  ParticipantRecord,
  ScoreValue,
  SessionAccessStatus,
  UnlockedStage,
} from './types';

type HashRoute = 'player' | 'admin' | 'guide';

function getHashRoute(): HashRoute {
  if (typeof window === 'undefined') return 'player';
  const h = window.location.hash.toLowerCase();
  if (h === '#admin') return 'admin';
  if (h === '#guide') return 'guide';
  return 'player';
}

export default function App() {
  const [route, setRoute] = useState<HashRoute>(() => getHashRoute());
  const [tokenInfo] = useState<{ token: string; isDemo: boolean }>(() => getTokenFromUrl());
  const [deviceId] = useState<string>(() => getOrCreateDeviceId());

  const [unlockedStage, setUnlockedStageState] = useState<UnlockedStage>(
    () => getGameState().unlocked_stage,
  );
  const [allParticipants, setAllParticipants] = useState<ParticipantRecord[]>(() =>
    getAllParticipants(),
  );

  // Bind badge token to current device on initial entry (when on player route)
  const [sessionState, setSessionState] = useState<{
    status: SessionAccessStatus;
    participant: ParticipantRecord;
  }>(() => {
    if (getHashRoute() !== 'player') {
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
      if (check.participant.device_id === null && getHashRoute() === 'player') {
        const rebound = ensureParticipantSession(tokenInfo.token, deviceId);
        setSessionState(rebound);
      } else {
        setSessionState({ status: 'ok', participant: check.participant });
      }
    } else if (getHashRoute() === 'player') {
      // Record was cleared from admin panel in another tab — re-register fresh empty record
      setSessionState(ensureParticipantSession(tokenInfo.token, deviceId));
    } else {
      setSessionState({
        status: 'ok',
        participant: {
          token: tokenInfo.token,
          device_id: deviceId,
          answers: {},
          total_score: 0,
          updated_at: new Date().toISOString(),
        },
      });
    }
  }, [tokenInfo.token, deviceId]);

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = getHashRoute();
      setRoute(nextRoute);
      if (nextRoute === 'player') {
        // Re-verify session upon returning to game (supports testing Device Lock immediately)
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

  const handleToggleSziBlocker = useCallback(
    (blockerId: string) => {
      const current = sessionState.participant.szi_blockers ?? [];
      const option = SZI_BLOCKER_OPTIONS.find((o) => o.id === blockerId);
      const isChecked = current.includes(blockerId);

      let next: string[];
      if (isChecked) {
        next = current.filter((id) => id !== blockerId);
      } else if (option?.exclusive) {
        next = [blockerId];
      } else {
        const exclusiveIds = new Set(
          SZI_BLOCKER_OPTIONS.filter((o) => o.exclusive).map((o) => o.id),
        );
        next = [...current.filter((id) => !exclusiveIds.has(id)), blockerId];
      }

      const result = saveParticipantSziBlockers(tokenInfo.token, deviceId, next);
      if (result.status === 'locked_other_device' && result.participant) {
        setSessionState({ status: 'locked_other_device', participant: result.participant });
        return;
      }
      if (result.participant) {
        setSessionState({ status: 'ok', participant: result.participant });
      }
    },
    [sessionState.participant.szi_blockers, tokenInfo.token, deviceId],
  );

  const handleExitAdmin = useCallback(() => {
    // Use hash assignment strictly (never History API pushState) for static hosting safety
    window.location.hash = '';
  }, []);

  if (route === 'guide') {
    return <TestingGuide onExitGuide={handleExitAdmin} />;
  }

  if (route === 'admin') {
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
      onToggleSziBlocker={handleToggleSziBlocker}
    />
  );
}
