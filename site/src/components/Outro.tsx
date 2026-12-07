import type {Ref} from 'react';

export function Outro({ref}: {ref: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} className="outro" style={{visibility: 'hidden'}}>
      <p className="display">
        <span><span className="metal" data-line>Três peças.</span></span>
        <span><span className="metal" data-line>Um <em>luar.</em></span></span>
      </p>
    </div>
  );
}
