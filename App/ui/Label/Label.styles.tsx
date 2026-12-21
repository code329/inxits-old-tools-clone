import * as LabelPrimitive from "@radix-ui/react-label";
import { styled, VariantProps } from "../../theme/stitches.config";

export const StyledLabel = styled(LabelPrimitive.Root, {
  // userSelect: "none",
  lineHeight: 1,
  fontSize: '1rem',
  color: '#05447A', //$gray8 - AR
  letterSpacing: "$widest",
  // fontWeight: '$semibold',
  // paddingLeft: 15,
  // marginBottom: 5,
  // fontFamily: "Roboto",
  fontFamily: "IntertightRegular",
  display: "inline-block",
  variants: {
    showCursor: {
      true: {
        cursor: "pointer",
      },
    },
  },
});

export const RequiredSpan = styled("span", {
  color: "red",

});

export type LabelVariantProps = VariantProps<typeof StyledLabel>;
