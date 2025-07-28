import iconData from '../assets/icons/selection.json';


export const iconosPrime = iconData.icons.map((icon: any) => {
  const iconName = icon.properties.name;
  return {
    label: iconName.replace(/-/g, ' ').replace(/\b\w/g, (char: string) => char.toUpperCase()),
    value: `pi-${iconName}`,
    type: 'prime' 
  };
});
