import "./BugCardSkeleton.css";

const BugCardSkeleton = () => {
  return (
    <div className="skCard">
      <div className="skTop">
        <div className="skTitle skShimmer" />
        <div className="skRow">
          <div className="skPill skShimmer" />
          <div className="skPill skShimmer" />
          <div className="skSmall skShimmer" />
        </div>
        <div className="skLine skShimmer" />
        <div className="skLine skShimmer" />
      </div>

      <div className="skAdmin">
        <div className="skSelect skShimmer" />
        <div className="skSelect skShimmer" />
      </div>

      <div className="skComposer">
        <div className="skInput skShimmer" />
        <div className="skBtn skShimmer" />
      </div>
    </div>
  );
};

export default BugCardSkeleton;