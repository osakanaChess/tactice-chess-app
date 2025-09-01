import { Chess } from 'chess.js';
import { useRouter } from 'expo-router';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Chessboard from 'react-native-chessboard';

const { width } = Dimensions.get('window');
const BOARD_SIZE = width * 0.9;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a192f',
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  topContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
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
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 10,
    position: 'absolute',
    alignSelf: 'center',
    top: '60%',
  }
});

/**
 * ref を転送する薄いラッパー
 * - 自動応手や巻き戻しで imperative API を使うため
 */
const ChessboardComponent = forwardRef(function ChessboardComponent(
  { fen, onMove },
  ref
) {
  const handleMove = (m) => {
    // いろんな版に対応
    const from = m?.from ?? m?.fromSquare;
    const to   = m?.to   ?? m?.toSquare;

    if (!from || !to) {
      // 無効ドロップや仕様差のときは何もしない
      return;
    }
    onMove(from, to);
  };

  return (
    <Chessboard
      ref={ref}
      fen={fen}
      boardSize={BOARD_SIZE}
      onMove={handleMove}
      colors={{ black: '#779952', white: '#edeed1' }}
    />
  );
});

export default function ProblemScreen() {
  const router = useRouter();
  const game = useMemo(() => new Chess(), []);
  const chessboardRef = useRef(null); // imperative API 用

  const [isLoading, setIsLoading] = useState(true);
  const [puzzle, setPuzzle] = useState(null);
  const [fen, setFen] = useState(game.fen());
  const [currentStep, setCurrentStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [gameState, setGameState] = useState('waiting'); // 'waiting', 'countdown', 'playing'
  const [countdown, setCountdown] = useState(3);

  // パズルを取得
  useEffect(() => {
    const fetchPuzzle = async () => {
      try {
        // --- テスト用ダミーデータ (solutionはUCI配列) ---
        const dummyData = {
          initialFen:'r3k2r/pb1p1pp1/4p3/2Q1P2p/6P1/1B3q1P/P4P1R/3R2K1 w kq - 0 22',
          solution:["d1d7", "e8d7", "b3a4", "b7c6", "c5d6", "f3c3", "d6c6"],
        };
        setPuzzle(dummyData);
        game.load(dummyData.initialFen);
        setFen(game.fen());
      } catch (error) {
        console.error("問題取得に失敗:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPuzzle();
  }, [game]);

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

  // ===== ユーザーの指し手処理 =====
  const onMove = (from, to) => {
    if (!puzzle || game.turn() !== 'w') {
      // ユーザー側は白番のみ許可
      // 黒番で動かされた場合はUIを戻す（保険）
      chessboardRef.current?.undo?.();
      return;
    }

    // 1) まずロジック側で試す
    const moveResult = game.move({ from, to });

    // 2) ルール上の不正手
    if (moveResult === null) {
      setFeedback('不正な手です');
      setTimeout(() => setFeedback(''), 1000);
      // 盤は既に動いているのでUIも戻す
      chessboardRef.current?.undo?.();
      return;
    }

    // 3) 正解判定（UCI比較）
    const userMoveUCI = `${from}${to}`;
    const correctMoveUCI = puzzle.solution[currentStep * 2];

    if (userMoveUCI === correctMoveUCI) {
      // --- 正解 ---
      setFen(game.fen());
      setFeedback('正解！');
      setTimeout(() => setFeedback(''), 1000);

      // まだ相手応手が残っているか？
      const replyIndex = currentStep * 2 + 1;
      if (replyIndex >= puzzle.solution.length) {
        // 応手なし（問題終了）
        setTimeout(() => router.push('/(dojo)/result'), 500);
        return;
      }

      // --- コンピュータ応手（UCI） ---
      setTimeout(() => {
        const computerMoveUCI = puzzle.solution[replyIndex];
        const fromSq = computerMoveUCI.slice(0, 2);
        const toSq = computerMoveUCI.slice(2, 4);

        // ロジック更新
        const mv = game.move({ from: fromSq, to: toSq });
        if (!mv) {
          // もし定義が矛盾していたらロールバックして通知
          console.warn('パズルの応手が不正です:', computerMoveUCI);
          game.undo(); // 応手を戻す（保険）
          return;
        }

        // 盤面をプログラムから動かす（ここが重要）
        chessboardRef.current?.move?.({ from: fromSq, to: toSq });

        setFen(game.fen());
        setCurrentStep((s) => s + 1);

        // 応手後にこれで終了ならリザルトへ
        if (replyIndex >= puzzle.solution.length - 1) {
          setTimeout(() => router.push('/(dojo)/result'), 500);
        }
      }, 300);

    } else {
      // --- 不正解 ---
      setFeedback('不正解...');
      setTimeout(() => setFeedback(''), 1000);

      // ロジックを戻す
      game.undo();
      // UIも戻す（imperative）
      chessboardRef.current?.undo?.();

      // 念のため同期
      setFen(game.fen());
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>問題ロード中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
            {feedback !== '' && <Text style={styles.feedbackText}>{feedback}</Text>}
          </View>
          <View style={styles.boardContainer}>
            <ChessboardComponent ref={chessboardRef} fen={fen} onMove={onMove} />
          </View>
          <View style={styles.bottomContainer} />
        </>
      )}
    </View>
  );
}