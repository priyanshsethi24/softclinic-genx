import { Injectable } from '@angular/core';
import { TreeData } from '../models/DrugClaassifcation-model';

@Injectable({
    providedIn: 'root'
})
export class TreeFunctionService {

    flatJsonArray(flattenedAray: Array<TreeData>, node: TreeData[]) {

        const array: Array<TreeData> = flattenedAray;
        node.forEach(element => {
            if (element.children) {
                array.push(element);
                this.flatJsonArray(array, element.children);
            }
        });
        return array;
    }

    findNodeMaxNodeLevel(node: TreeData[]) {
        const flatArray = this.flatJsonArray([], node);
        const flatArrayWithoutChildren = [];
        flatArray.forEach(element => {
            flatArrayWithoutChildren.push(element.nodeLevel);
        });
        return Math.max(...flatArrayWithoutChildren);
    }

    findPosition(id: string, data: TreeData[]) {
        for (let i = 0; i < data.length; i += 1) {
            if (id === data[i].id) {
                return i;
            }
        }
    }

    findFatherNode(id: string, data: TreeData[]) {

        for (let i = 0; i < data.length; i += 1) {
            const currentFather = data[i];
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id === currentFather.children[z]['id']) {
                    return [currentFather, z];
                }
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id !== currentFather.children[z]['id']) {
                    const result = this.findFatherNode(id, currentFather.children);
                    if (result !== false) {
                        return result;
                    }
                }
            }
        }
        return false;
    }

    findCurrentNode(id: string, data: TreeData[]) {

        for (let i = 0; i < data.length; i += 1) {
            const currentFather = data[i];
            if (currentFather.id == id) {
                return [currentFather, i];
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id === currentFather.children[z]['id']) {
                    return [currentFather.children[z], z];
                }
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id !== currentFather.children[z]['id']) {
                    const result = this.findCurrentNode(id, currentFather.children);
                    if (result !== false) {
                        return result;
                    }
                }
            }
        }
        return false;
    }

}
