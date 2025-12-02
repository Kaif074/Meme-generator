import React, { useEffect, useRef } from 'react';
import { Smile, MousePointer2 } from 'lucide-react';

function App() {
  const blobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!blobRef.current) return;

      const blob = blobRef.current;
      const blobRect = blob.getBoundingClientRect();

      // Look up/down
      if (e.clientY < blobRect.top) {
        blob.classList.add('look-up');
        blob.classList.remove('look-down');
      } else if (e.clientY > blobRect.top + 150) {
        blob.classList.add('look-down');
        blob.classList.remove('look-up');
      } else {
        blob.classList.remove('look-up', 'look-down');
      }

      // Look left/right
      if (e.clientX < blobRect.left) {
        blob.classList.add('look-left');
        blob.classList.remove('look-right');
      } else if (e.clientX > blobRect.left + 235) {
        blob.classList.add('look-right');
        blob.classList.remove('look-left');
      } else {
        blob.classList.remove('look-left', 'look-right');
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-green-600 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-2">
            <Smile className="w-10 h-10" />
            互动表情小脸
            <MousePointer2 className="w-8 h-8" />
          </h1>
          <p className="text-green-100 text-lg max-w-2xl mx-auto">
            移动鼠标，看看小脸的反应！这个可爱的小脸会跟随你的鼠标移动并改变表情。
            试着把鼠标移动到不同的方向，看看它会有什么有趣的表现！
          </p>
        </div>

        {/* Face Container */}
        <div className="flex items-center justify-center">
          <div className="bg-white/10 backdrop-blur-md p-12 rounded-2xl shadow-xl">
            <div
              ref={blobRef}
              className="h-[150px] w-[235px] bg-[hsl(100,50%,80%)] relative rounded-[25px] shadow-[5px_5px_10px_hsl(100,50%,35%)] cursor-pointer border-[5px] border-black hover:eye:h-[5px] hover:eye:rounded-none hover:eyes:top-[45px] group transform transition-transform hover:scale-105"
            >
              <div className="eyes absolute top-[32px] transition-[0.10s]">
                <div className="eye left-eye absolute h-[30px] w-[30px] rounded-full bg-[hsl(0,0%,25%)] transition-[0.10s] left-[50px]" />
                <div className="eye right-eye absolute h-[30px] w-[30px] rounded-full bg-[hsl(0,0%,25%)] transition-[0.10s] left-[150px]" />
              </div>
              <div className="mouth absolute top-[90px] h-[20px] w-[60px] left-[85px] rounded-[0_0_100%_100%] bg-[hsl(0,0%,25%)]" />
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="text-center mt-12">
          <p className="text-green-100 text-sm">
            把鼠标悬停在小脸上，看它眨眼睛！
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;