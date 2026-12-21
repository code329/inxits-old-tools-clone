import { styled } from "@App/theme/stitches.config";
import ReactPaginate from "react-paginate";

export const GridContainer = styled("div", {
  overflowX: "auto",
});

//table
export const Table = styled("table", {
  width: "100%",
  borderSpacing: 0,
  borderCollapse: "collapse",
  variants: {
    bordered: {
      true: {
        borderWidth: "1px",
        borderRadius: "$base",
        borderStyle: "solid",
        borderColor: "$gray5",
      },
    },
  },
});

//table head
export const ColumnParent = styled("thead", {
  bg: "$gray1",
  height: "2rem",
});

export const ColumnRow = styled("tr", {
  borderBottomWidth: "1px",
  borderTopWidth: "0px",
  borderLeftWidth: "0px",
  borderRightWidth: "0px",
  borderStyle: "solid",
  borderColor: "$gray4",
});

//th
export const Column = styled("th", {
  // p: "$2",
  paddingLeft: "$10",
  paddingRight: "$10",
  fontWeight: "$normal",
  variants: {
    position: {
      center: {
        textAlign: "center",
      },
      right: {
        textAlign: "right",
      },
      left: {
        textAlign: "left",
      },
    },
  },
});

//data parent
export const DataParent = styled("tbody", {});

//Data parent
export const DataRow = styled("tr", {
  transition: "all 150ms linear",

  variants: {
    density: {
      compact: {
        height: "1.5rem",
      },
      standard: {
        height: "2.2rem",
      },

      comfortable: {
        height: "2.8rem",
      },
    },
    currentStyle: {
      striped: {
        "&:nth-child(even)": {
          bg: "$gray4",
        },
      },
      bordered: {
        borderBottomWidth: "1px",
        borderTopWidth: "0px",
        borderLeftWidth: "0px",
        borderRightWidth: "0px",
        borderStyle: "solid",
        borderColor: "$gray4",
      },
      plain: {

      }
    },
  },
  defaultVariants: {
    density: "standard",
    currentStyle: "bordered"
  },
});

export const DraggableSpan = styled("span", {
  cursor: "move",
  variants: {
    show: {
      true: {
        opacity: 1,
      },
      false: {
        opacity: 0,
      },
    },
  },
  defaultVariants: {
    show: false,
  },
});

//data cell
export const DataCell = styled("td", {
  paddingLeft: "$10",
  paddingRight: "$10",
  variants: {
    position: {
      center: {
        textAlign: "center",
      },
      right: {
        textAlign: "right",
      },
      left: {
        textAlign: "left",
      },
    },
  },
});

export const SingleAction = styled("span", {
  cursor: "pointer",
  height: "15px",
  width: "15px",
  "&:hover": {
    transform: "translateY(-1.5px)",
  },
  "&:active": {
    scale: 0.97,
  },
});

export const ActionButtonWrapper = styled("td", {
  alignItems: "center",
});

export const TriggerButton = styled("button", {
  all: "unset",
  fontFamily: "inherit",
  display: "inline-block",
  // py: "$2",
  px: "$4",
  // borderRadius: "$md",
  alignItems: "center",
  justifyContent: "center",
  color: "#000",
  // color: "$pText1",
  // $$bs: "$colors$indigo5",
  // borderColor: "$bgSolid1",
  // borderWidth: "1px",
  // borderStyle: "solid",
  "&:hover": {
    backgroundColor: "$bgHover",
 },
  // "&:focus": { backgroundColor: "$bgActive" },
});

export const StyledPagination = styled(ReactPaginate, {
  display: "flex",
  alignItems: "center",
  listStyle: "none",
  minHeight: "1.5rem",
  my: 0,
  "& li": {
    px: "$6",
    cursor: "pointer",
    // color: "$pText1",
    color: "#fff",
    fontSize: 14,
    // transition: "all 50ms linear",
    "& a": {
      color: "#fff",
    },
    "&.activeClass": {
      color: "#fff",
      bg: "#0a5195",
      //color: "#fff",
      borderColor: "#0a5195",
      border: "solid 1px #0a5195",
     // bg: "#464646",
      borderRadius: "3px",
    },
    "&.disabled": {
      "&:hover": {
        color: "#fff",
        bg: "#262626",
        cursor: "no-drop",
        borderRadius: "3px",
      },
    },
    "&:hover": {
      color: "#fff",
      // bg: "$cardBg",
      bg: "#464646",
      borderRadius: "3px",
    },
    "&.next": {
      cursor: "pointer",
    },
  },
});

export const LimitWrapper = styled("div", {
  display: "flex",
  gap: "$4",
});

export const StyledLimit = styled("span", {
  all: "unset",
  height: "32px",
  width: "32px",
  fontFamily: "inherit",
  display: "flex",
  borderRadius: "$md",
  alignItems: "center",
  justifyContent: "center",
  borderColor: "$bg1",
  borderWidth: "1px",
  borderStyle: "solid",
  color: "$pText1",
  cursor: "pointer",
  variants: {
    active: {
      true: {
        backgroundImage: '$gradient',
        color: "$whiteA12"
        // $$bs: "$colors$indigo5",
        // borderColor: "$bgSolid1",
        // borderWidth: "1px",
        // borderStyle: "solid",
      },
    },
  },
  "&:hover": { backgroundColor: "$bgHover" },
  "&:focus": { backgroundColor: "$bgActive" },
});
