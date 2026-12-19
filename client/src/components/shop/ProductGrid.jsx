import Reveal from "@/components/common/Reveal";
import { useProductActions } from "@/hooks/useProductActions";
import ProductTile from "./ProductTile";
import TileSkeleton from "./TileSkeleton";

export default function ProductGrid({ products, isLoading, className, skeletons = 8 }) {
  const tileProps = useProductActions();
  return (
    <div className={`grid ${className}`}>
      {isLoading
        ? Array.from({ length: skeletons }, (_, index) => <TileSkeleton key={index} />)
        : products.map((product, index) => (
            <Reveal key={product._id} delay={(index % 4) * 70} className="min-w-0">
              <ProductTile {...tileProps(product)} eager={index < 4} />
            </Reveal>
          ))}
    </div>
  );
}
