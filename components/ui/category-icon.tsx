import {
  HiOutlineTruck,
  HiOutlineLightBulb,
  HiOutlineTrash,
  HiOutlineBeaker,
  HiOutlineClipboardDocumentList,
} from "react-icons/hi2";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  road: HiOutlineTruck,
  lighting: HiOutlineLightBulb,
  waste: HiOutlineTrash,
  water: HiOutlineBeaker,
  other: HiOutlineClipboardDocumentList,
};

interface CategoryIconProps {
  category: string;
  className?: string;
}

export default function CategoryIcon({
  category,
  className = "w-5 h-5",
}: CategoryIconProps) {
  const Icon = iconMap[category] ?? iconMap.other;
  return <Icon className={className} />;
}
