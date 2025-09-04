import cv2
import dlib
import time
import numpy as np

# 顔検出器（Haar Cascade）
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
# dlib 68点ランドマークモデル
predictor = dlib.shape_predictor('shape_predictor_68_face_landmarks.dat')

# Webカメラ
cap = cv2.VideoCapture(0)
cap.set(cv2.CAP_PROP_FPS, 15)

prev = 0
fps = 15
interval = 1.0 / fps

while True:
    now = time.time()
    if now - prev < interval:
        time.sleep(interval - (now - prev))
    prev = time.time()

    ret, frame = cap.read()
    if not ret:
        break
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    for (x, y, w, h) in faces:
        # dlib用にrect変換
        rect = dlib.rectangle(int(x), int(y), int(x + w), int(y + h))
        landmarks = predictor(gray, rect)
        # 68点ランドマーク座標取得
        points = np.array([[p.x, p.y] for p in landmarks.parts()])
        for (px, py) in points:
            cv2.circle(frame, (px, py), 2, (0, 255, 0), -1)

        # 簡易視線推定（左右・上下）
        left_eye = points[36:42]
        right_eye = points[42:48]
        # 目の中心
        left_center = left_eye.mean(axis=0).astype(int)
        right_center = right_eye.mean(axis=0).astype(int)
        eye_center = ((left_center + right_center) // 2)
        cv2.circle(frame, tuple(eye_center), 4, (255, 0, 0), -1)
        # 目の開き具合や瞳孔位置で視線方向を推定（ここでは中心のみ描画）
        cv2.putText(frame, 'Gaze', tuple(eye_center), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255,0,0), 1)

    cv2.imshow('Face & Gaze Tracking', frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows() 