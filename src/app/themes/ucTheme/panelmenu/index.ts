import { PanelMenuDesignTokens } from '@primeng/themes/types/panelmenu';

export default {
    root: {
        gap: '0rem',
        transitionDuration: '{transition.duration}'
    },
    panel: {
        background: '{panel.background}',
        borderColor: '{panel.borderColor}',
        borderWidth: '0px',
        color: '{panel.color}',
        padding: '0.25rem 0.25rem',
        borderRadius: '0px',
        first: {
            borderWidth: '1px',
            topBorderRadius: '0px'
        },
        last: {
            borderWidth: '1px',
            bottomBorderRadius: '0px'
        }
    },
    item: {
        focusBackground: '{navigation.item.focus.background}',
        color: '{navigation.item.color}',
        focusColor: '{navigation.item.focus.color}',
        gap: '0.5rem',
        padding: '{navigation.item.padding}',
        borderRadius: '0px',
        icon: {
            color: '{navigation.item.icon.color}',
            focusColor: '{navigation.item.icon.focus.color}'
        }
    },
    submenu: {
        indent: '1rem'
    },
    submenuIcon: {
        color: '{navigation.submenu.icon.color}',
        focusColor: '{navigation.submenu.icon.focus.color}'
    }
} as PanelMenuDesignTokens;
