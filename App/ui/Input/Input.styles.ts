import { cssFocusVisible, styled } from "../../theme/stitches.config";


export const StyledInput = styled(

  'input', {
  // my: 0,
  width: "100%",
  position: 'relative',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: '$borderLight',
  transition: '$default',

  variants: {
    size: {
      xs: {
        $$buttonPadding: '$space$3',
        px: '$3',
        height: '$10',
        lh: '$space$10',
        // width: 'auto',
        minWidth: '$20',
        fontSize: '$tiny',
        // br: '$xs'
      },
      xxs: {
        $$buttonPadding: '$space$3',
        px: '$3',
        height: '$10',
        lh: '$space$10',
        // width: 'auto',
        minWidth: '$20',
        fontSize: '$tiny',
        // br: '$xs'
      },
      sm: {
        $$buttonPadding: '$space$5',
        px: '$5',
        height: '$11',
        lh: '$space$12',
        // width: 'auto',
        minWidth: '$36',
        fontSize: '$base',
        // br: '$sm'
      },
      ss: {
        // $$buttonPadding: '$space$5',
        px: '$5',
        // height: '$11',
        lh: '$space$12',
        // width: 'auto',
        minWidth: '$36',
        fontSize: '$xs',
        border: "none",
        // br: '$sm'
      },
      md: {
        $$buttonPadding: '$space$7',
        px: '$7',
        height: '$14',
        lh: '$space$14',
        // width: 'auto',
        minWidth: '$48',
        fontSize: '$xs',
        // br: '$md'
      },
      lg: {
        $$buttonPadding: '$space$9',
        px: '$9',
        height: '$15',
        lh: '$space$15',
        // width: 'auto',
        minWidth: '$60',
        fontSize: '$base',
        // br: '$base'
      },
      xl: {
        $$buttonPadding: '$space$10',
        px: '$10',
        height: '$17',
        lh: '$space$17',
        // width: 'auto',
        minWidth: '$72',
        fontSize: '$sm',
        // br: '$xl'
      }
    },
    color: {
      none: {
        backgroundColor: "transparent",
        border: 'none',
        fontWeight: '800',
        padding: 0
      },
      default: {
        backgroundColor: "transparent",
        // backgroundColor: "$gray3",
        '&:focus': {
          // $$bsColor: '$colors$indigo4',
          // boxShadow: '0 0 0 0.25rem $$bsColor',
          // outline: 0,
          // outlineColor: '$blue1'
        },
        '&:focus-visible': {
          outlineColor: '$blue1'
        },
      },
      bggray: {
        backgroundColor: "$gray3",
        '&:focus': {
          // $$bsColor: '$colors$indigo4',
          // boxShadow: '0 0 0 0.25rem $$bsColor',
          // outline: 0,
          outlineColor: '$blue1'
        },
        '&:focus-visible': {
          outlineColor: '$blue1'
        },
      }
    },
    rounded: {
      true: {
        br: '$pill'
      }
    },
    // error: {
    //   true: {
    //     borderColor: "$eborder",
    //     '&:focus': {
    //       outlineColor: "#D80E0E",
    //     },
    //   }
    // },
    // disabled: {
    //   true: {
    //     backgroundColor: "$gray2",
    //     '&:focus': {
    //       outlineColor: "$gray2",
    //     },
    //     '&:hover': {
    //       cursor: "not-allowed",
    //     },
    //   }
    // },
    success: {
      true: {
        borderColor: "$gborder",
        '&:focus': {
          outlineColor: "$green8",
        },
      }
    },
  },
  defaultVariants: {
    color: 'default',
    size: 'ss',
  }
},

  cssFocusVisible
);


export const SmallText = styled('div', {
  variants: {
    type: {
      error: {
        color: "#D80E0E",
        fontSize: "0.7rem",


      },
      note: {
        color: "$gray9",
        fontSize: "12px"
      },
    }
  }
})