import { Chess } from 'chess.js';
import { useRouter } from 'expo-router';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Chessboard from 'react-native-chessboard';

const { width } = Dimensions.get('window');
const BOARD_SIZE = Math.min(width * 0.9, 420);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a192f',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    marginTop: 10,
  },
  startButton: {
    backgroundColor: '#007bff',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginTop: 32,
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  countdownText: {
    fontSize: 96,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 60,
  },
  topContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingTop: 16,
    paddingBottom: 8,
  },
  timerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  boardContainer: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
  },
  bottomContainer: {
    flex: 1,
  },
  feedbackText: {
    color: 'yellow',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
  },
});

/**
 * 盤コンポーネント
 * - onMove の引数仕様の違いに両対応
 * - 不正手は false を返してスナップバック（ref.resetBoard は使わない）
 */
const ChessboardComponent = forwardRef(function ChessboardComponent({ fen, onMove }, ref) {
  const handleMove = useCallback((payload) => {
    // 1) { from, to, piece, ... } 形式
    if (payload?.from && payload?.to) {
      return onMove(payload.from, payload.to, payload.piece);
    }
    // 2) { move: { from, to }, state, ... } 形式
    if (payload?.move?.from && payload?.move?.to) {
      return onMove(payload.move.from, payload.move.to, payload.move.piece);
    }
    // 想定外の形なら拒否
    return false;
  }, [onMove]);

  return (
    <Chessboard
      ref={ref}
      fen={fen}
      boardSize={BOARD_SIZE}
      onMove={handleMove}
      withLetters
      withNumbers
      colors={{
        black: '#779952',
        white: '#edeed1',
      }}
    />
  );
});

export default function ProblemScreen() {
  const router = useRouter();

  // Chess インスタンスは useRef で固定
  const chessRef = useRef(new Chess());

  const [isLoading, setIsLoading] = useState(true);
  const [puzzle, setPuzzle] = useState(null);
  const [fen, setFen] = useState(() => chessRef.current.fen());
  const [currentStep, setCurrentStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [gameState, setGameState] = useState('waiting'); // 'waiting' | 'countdown' | 'playing'
  const [countdown, setCountdown] = useState(3);

  // パズル取得（ダミー）
  useEffect(() => {
    const fetchPuzzle = async () => {
      try {
        const dummyData = {
          initialFen: 'r3k2r/pb1p1pp1/4p3/2Q1P2p/6P1/1B3q1P/P4P1R/3R2K1 w kq - 0 22',
          solution: ["Rxd7", "Kxd7", "Ba4", "Bc6", "Qd6", "Qc8", "Bc6"],
        };
        setPuzzle(dummyData);
        const chess = chessRef.current;
        const ok = chess.load(dummyData.initialFen);
        if (!ok) {
          throw new Error('Invalid FEN');
        }
        setFen(chess.fen());
      } catch (e) {
        console.error('問題取得に失敗:', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPuzzle();
  }, []);

  // カウントダウン
  useEffect(() => {
    if (gameState !== 'countdown' || countdown === 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [gameState, countdown]);

  // カウントダウン終了
  useEffect(() => {
    if (countdown === 0) setGameState('playing');
  }, [countdown]);

  const handleStart = () => {
    if (isLoading) return;
    setCountdown(3);
    setGameState('countdown');
  };

  // ユーザーの指し手
  const onMove = useCallback((from, to) => {
    const chess = chessRef.current;
    if (!puzzle) return false;

    // 白手番のみ許可（ダミー問題は白番から）
    if (chess.turn() !== 'w') return false;

    const userMoveUCI = `${from}${to}`;
    const correctMoveUCI = puzzle.solution[currentStep * 2]; // 偶数番がユーザーの手

    if (userMoveUCI !== correctMoveUCI) {
      setFeedback('不正解...');
      setTimeout(() => setFeedback(''), 800);
      return false; // スナップバック
    }

    // 正解 → 実際に進める
    const moveResult = chess.move({ from, to });
    if (!moveResult) {
      // 合法手でなかった場合もスナップバック
      setFeedback('不正解...');
      setTimeout(() => setFeedback(''), 800);
      return false;
    }

    setFen(chess.fen());
    setFeedback('正解！');
    setTimeout(() => setFeedback(''), 800);

    // 最終手判定（「自分の最終手」で終わる場合）
    if (currentStep * 2 + 1 >= puzzle.solution.length - 1) {
      setTimeout(() => {
        // 終了演出など
        Alert.alert('クリア', '問題を解きました！');
        router.push('/(dojo)/result');
      }, 400);
      return true;
    }

    // コンピュータ応手（1手だけ）
    setTimeout(() => {
      const replyUCI = puzzle.solution[currentStep * 2 + 1];
      const fromSq = replyUCI.slice(0, 2);
      const toSq = replyUCI.slice(2, 4);
      chess.move({ from: fromSq, to: toSq });
      setFen(chess.fen());
      setCurrentStep((s) => s + 1);
    }, 250);

    return true;
  }, [puzzle, currentStep, router]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>問題ロード中...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: 8 }]}>
      {gameState === 'waiting' && (
        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>開始</Text>
        </TouchableOpacity>
      )}

      {gameState === 'countdown' && (
        <Text style={styles.countdownText}>{countdown}</Text>
      )}

      {gameState === 'playing' && puzzle && (
        <>
          <View style={styles.topContainer}>
            <Text style={styles.timerText}>Time: 00:00</Text>
            {!!feedback && <Text style={styles.feedbackText}>{feedback}</Text>}
          </View>

          <View style={styles.boardContainer}>
            <ChessboardComponent fen={fen} onMove={onMove} />
          </View>

          <View style={styles.bottomContainer} />
        </>
      )}
    </SafeAreaView>
  );
}