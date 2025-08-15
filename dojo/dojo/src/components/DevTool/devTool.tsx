import React from 'react';
import Tile from '../Homepage/Tile';
import { tiles } from './tileData';



const DevTool: React.FC = ({ }) => {
    return (
        <div className="px-4 sm:px-6 lg:px-8 xl:px-24">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 w-full max-w-[1800px] mx-auto">
                {tiles.map((tile) => (
                    <Tile
                        key={tile.title}
                        title={tile.title}
                        links={tile.links}
                        icon={tile.icon}
                        iconBgColor={tile.iconBgColor}
                        iconColor={tile.iconColor}
                        borderTopColor={tile.borderTopColor} />
                ))}
            </div>
        </div>
    );
};


export default DevTool;
