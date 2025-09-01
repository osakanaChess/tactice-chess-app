import { Chess } from 'chess.js';
import { useRouter } from 'expo-router';
import { forwardRef, useEffect, useMemo, useState } from 'react';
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
 * 内部で盤コンポーネントを定義（元 ChessboardComponent.js）
 */
const ChessboardComponent = forwardRef(({ fen, onMove }, ref) => {
  const handleMove = (move) => {
    const isMoveSuccessful = onMove(move.from, move.to);
    if (!isMoveSuccessful && ref?.current) {
      ref.current.resetBoard(fen); // 不正解時は盤を戻す
    }
  };

  return (
    <Chessboard
      ref={ref}
      fen={fen}
      boardSize={BOARD_SIZE}
      onMove={handleMove}
      colors={{
        black: '#779952',
        white: '#edeed1',
      }}
    />
  );
});
ChessboardComponent.displayName = "ChessboardComponent";

export default function ProblemScreen() {
  const router = useRouter();
  const game = useMemo(() => new Chess(), []);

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
        // --- テスト用ダミーデータ ---
        const dummyData = {
          initialFen: 'r1bqkbnr/pp1ppppp/2n5/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
          solution: ['d2d4', 'c5d4', 'c2c3', 'd4c3', 'b1c3'],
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

  // ユーザーの指し手処理
  const onMove = (from, to) => {
    if (!puzzle || game.turn() !== 'w') return false;

    const userMoveUCI = `${from}${to}`;
    const correctMoveUCI = puzzle.solution[currentStep * 2];

    if (userMoveUCI === correctMoveUCI) {
      const moveResult = game.move({ from, to });
      if (moveResult) {
        setFen(game.fen());
        setFeedback('正解！');
        setTimeout(() => setFeedback(''), 1000);

        // 最終手か？
        if (currentStep * 2 + 1 >= puzzle.solution.length - 1) {
          setTimeout(() => router.push('/(dojo)/result'), 500);
          return true;
        }

        // コンピュータ応手
        setTimeout(() => {
          const computerMoveUCI = puzzle.solution[currentStep * 2 + 1];
          const fromSq = computerMoveUCI.substring(0, 2);
          const toSq = computerMoveUCI.substring(2, 4);
          game.move({ from: fromSq, to: toSq });
          setFen(game.fen());
          setCurrentStep(currentStep + 1);
        }, 300);

        return true;
      }
    }

    setFeedback('不正解...');
    setTimeout(() => setFeedback(''), 1000);
    return false;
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
            <ChessboardComponent fen={fen} onMove={onMove} />
          </View>
          <View style={styles.bottomContainer} />
        </>
      )}
    </View>
  );
}