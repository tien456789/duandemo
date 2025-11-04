declare module "react-image-lightbox" {
  import * as React from "react";

  export interface LightboxProps {
    mainSrc: string;
    nextSrc?: string;
    prevSrc?: string;
    onCloseRequest: () => void;
    onMovePrevRequest?: () => void;
    onMoveNextRequest?: () => void;
    imageTitle?: React.ReactNode;
    imageCaption?: React.ReactNode;
    enableZoom?: boolean;
    reactModalStyle?: any;
    toolbarButtons?: React.ReactNode[];
  }

  const Lightbox: React.ComponentType<LightboxProps>;
  export default Lightbox;
}


