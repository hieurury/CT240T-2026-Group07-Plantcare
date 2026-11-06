import React from 'react';
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

export interface WeekDndBoardProps {
  onDragEnd: (event: DragEndEvent) => void;
  onDragCancel?: () => void;
  className?: string;
  children: React.ReactNode;
}

// Khung lưới 7 cột ngày kèm ngữ cảnh kéo thả.
// - Chuột: phải kéo lệch ~6px mới bắt đầu, nên bấm thẻ để đánh dấu xong không bị tính là kéo.
// - Cảm ứng: giữ ~250ms rồi mới kéo, để vuốt cuộn trang không bị chặn.
// - Bàn phím: Space/Enter trên thẻ để nhấc, phím mũi tên để di chuyển.
export const WeekDndBoard: React.FC<WeekDndBoardProps> = ({
  onDragEnd,
  onDragCancel,
  className,
  children,
}) => {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor)
  );

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd} onDragCancel={onDragCancel}>
      <div className={className}>{children}</div>
    </DndContext>
  );
};

export default WeekDndBoard;
